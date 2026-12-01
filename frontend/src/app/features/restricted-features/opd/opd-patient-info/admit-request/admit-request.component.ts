import { BehaviorSubject, filter, finalize, forkJoin, map, Observable, switchMap, timer } from "rxjs";

import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectionStrategy, Component, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { deepClone, formatTime, getCurrentInstitution, getCurrentLocalTime } from "@shared/functions";
import { IOpdDoctorAdmitRequestForm } from "@shared/models/forms/opd-doctor-admit-request.form";
import { OpdDoctorAdmitRequestPayload } from "@shared/models/payload/opd-doctor-admit-request.payload";
import { OpdDoctorAdmitRequestCancelPayload } from "@shared/models/payload/opd-doctor-admit-request-cancel.payload";
import { IOpdDoctorAdmitRequestView } from "@shared/models/view/opd-doctor-admit-request.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

import { AdmissionOrdersComponent } from "./admission-orders/admission-orders.component";
import { AdmitRequestCancelDialogComponent } from "./admit-request-cancel-dialog/admit-request-cancel-dialog.component";
import { AdmitRequestCardComponent } from "./admit-request-card/admit-request-card.component";
import { AdmitRequestCreateEditComponent } from "./admit-request-create-edit/admit-request-create-edit.component";
import { ADMIT_REQUEST_CREATE_EDIT_TOKEN } from "./admit-request-create-edit/admit-request-create-edit.token";
import { IAdmitRequestCreateEdit } from "./shared/models/interfaces";
import { MapInputAdmitRequestCardPipe } from "./shared/pipe/map-input-admit-request-card.pipe";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OrderListModule } from "../../../ipd/work-list/order-list/order-list.module";
import { PatientOrderPayload } from "@shared/models/payload/patient-order.payload";
import { PatientOrderFormModel } from "@shared/models/forms/patient-order.form";
import { IpdOrderSheetPayload } from "@shared/models/payload/ipd-order-sheet.payload";
import { PatientInfoLayoutComponent } from "../patient-info-layout/patient-info-layout.component";

@Component({
	selector: "app-admit-request",
	templateUrl: "./admit-request.component.html",
	styleUrls: ["./admit-request.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		AdmitRequestCreateEditComponent,
		AdmitRequestCardComponent,
		PatientInfoLayoutComponent,
		MapInputAdmitRequestCardPipe,
		LoaderContentComponent,
		AccordionModule,
		ButtonComponent,
		AdmissionOrdersComponent,
		BlockEmptyComponent,
    OrderListModule,
	],
	//changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class AdmitRequestComponent extends BaseComponent implements OnInit {
	@ViewChild(ADMIT_REQUEST_CREATE_EDIT_TOKEN) private _admitRequestCreateEditComponent: IAdmitRequestCreateEdit<
		FormGroup<IOpdDoctorAdmitRequestForm>["value"]
	>;
	@ViewChild("adminRequest") adminRequestComponent: AdmitRequestCreateEditComponent;
	@ViewChild("admissionOrdersComponent") admissionOrdersComponent!: AdmissionOrdersComponent;

	protected isViewOnly: boolean = false;
	public isShowAdmissionOrder: boolean;
	public admitType:string;

	protected currentAdmitRequestData$: Observable<
		IOpdDoctorAdmitRequestView | FormGroup<IOpdDoctorAdmitRequestForm>["value"] | null
	> = timer(0).pipe(switchMap(() => this._currentAdmitRequestBehaviorSubject$));
	protected facilityStationTypeEnum$: Observable<{
		facilityResourceType: number | undefined;
		stationType: number | undefined;
	}> = forkJoin([
		this._masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
		this._masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
	]).pipe(
		map(response => {
			return {
				facilityResourceType: response[0].items.find(value => value.label === FacilityResourceTypesEnum.NURSE_STATION)
					?.idInt,
				stationType: response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt
			};
		})
	);
	protected organizationId$: Observable<string> = this._companyWrapperService.getFirstCompanyDetails().pipe(
		filter(response => !!response.idUlid),
		map(response => response.idUlid)
	);
	protected priorityType$: Observable<IRadio[]> = this._sharedWrapperService
		.getEnumType({ enum_type: EnumTypesApiEnum.SEVERITY })
		.pipe(
			map(res => {
				// TODO: The API response has unmatch UI. Only 2 items needed.
				const urgentData: IRadio[] = [
					{
						label: res[0].value as string,
						value: res[0].id,
						status: "success"
					},
					{
						label: res[1].value as string,
						value: res[1].id,
						status: "danger"
					}
				];

				return urgentData;
			})
		);
	protected admitRequests$: Observable<
		(IOpdDoctorAdmitRequestView | FormGroup<IOpdDoctorAdmitRequestForm>["value"])[]
	> = timer(0).pipe(switchMap(() => this._admitRequestsBehaviorSubject$));
	protected isLoadingBehaviorSubject$: BehaviorSubject<boolean> = new BehaviorSubject(false);

	private _admitRequestsBehaviorSubject$: BehaviorSubject<
		(IOpdDoctorAdmitRequestView | FormGroup<IOpdDoctorAdmitRequestForm>["value"])[]
	> = new BehaviorSubject<(IOpdDoctorAdmitRequestView | FormGroup<IOpdDoctorAdmitRequestForm>["value"])[]>([]);
	private _currentAdmitRequestBehaviorSubject$: BehaviorSubject<
		IOpdDoctorAdmitRequestView | FormGroup<IOpdDoctorAdmitRequestForm>["value"] | null
	> = new BehaviorSubject<IOpdDoctorAdmitRequestView | FormGroup<IOpdDoctorAdmitRequestForm>["value"] | null>(null);
	public editOrderData:any;

	constructor(
		private _masterDataService: MasterDataService,
		private _companyWrapperService: CompanyWrapperService,
		private _opdWrapperService: OpdWrapperService,
		private _utilityService: UtilityService,
		private _matDialog: MatDialog,
		private _sharedWrapperService: SharedWrapperService,
		private translocoService: TranslocoService,
		private activeRoute: ActivatedRoute,
		private opdRequestStateService: OPDRequestStateService
	) {
		super();
		this._initialData();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if (res?.isBillPaid) this.isViewOnly = true;
    });
	}

	protected onAdd(formValue: FormGroup<IOpdDoctorAdmitRequestForm>["value"]): void {
		this._currentAdmitRequestBehaviorSubject$.next(null);
		this._admitRequestsBehaviorSubject$.next([...this._admitRequestsBehaviorSubject$.value, formValue]);
		this.isShowAdmissionOrder = true;
	}

	protected onCancelClick(item: IOpdDoctorAdmitRequestView): void {
		this._admitRequestsBehaviorSubject$.next([...this._admitRequestsBehaviorSubject$.value, item]);
		this._currentAdmitRequestBehaviorSubject$.next(null);
		this.isShowAdmissionOrder = false;
	}

	protected onEditClick(
		item: IOpdDoctorAdmitRequestView | FormGroup<IOpdDoctorAdmitRequestForm>["value"],
		index: number
	): void {
		this._currentAdmitRequestBehaviorSubject$.next(null);
		this._currentAdmitRequestBehaviorSubject$.next(deepClone(item));
		this._admitRequestsBehaviorSubject$.next([]);
		this.isShowAdmissionOrder = true;
		this.editOrderData = item;
	}

	protected saveAll(): void {
		const formValue = this._admitRequestsBehaviorSubject$.value.at(
			-1
		) as FormGroup<IOpdDoctorAdmitRequestForm>["value"];
		if (!formValue) {
			// add this into translate file
			const successMessage = this.translocoService.translate("admit_empty_message", {}, "opd");
			this._utilityService.displayErrorSnackbarWithMessage(successMessage);
			return;
		}
		if (formValue.id) {
			formValue.admitTime = formatTime(getCurrentLocalTime())
			this._updateAdmitRequest(formValue.id, formValue);
		} else {
			this._addNewAdmitRequests();
		}
	}

	protected onSave(formValue: FormGroup<IOpdDoctorAdmitRequestForm>["value"]): void {
		this._updateAdmitRequest(formValue.id!, formValue);
	}

	protected onDelete(
		item: IOpdDoctorAdmitRequestView | FormGroup<IOpdDoctorAdmitRequestForm>["value"],
		index: number
	): void {
		if (item.id) {
			this._openConfirmCancelDialog(item.id);
		} else {
			this._currentAdmitRequestBehaviorSubject$.next({});
			this._admitRequestsBehaviorSubject$.next(this._admitRequestsBehaviorSubject$.value.splice(index, 1));
		}
	}

	public onAdmit(event:any){
		let billType = event === 'bill' ? "Admit with billing" : "Admit without billing" ;
		this.admitType = billType;
		let payload ={
			visit_uuid : this.opdRequestStateService.currentOPDVisit?.visitIdUlid,
			type: billType
		};
		console.log(payload);
		this._opdWrapperService.billStatusAdmitRequest(payload).pipe(this.pickFirstOrUntil())
		.subscribe({
			next: res => {
				const successMessage = res;
				this._utilityService.showSnackBarCloseLabel(successMessage);

			},
			error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	private _initialData(): void {
		this.isLoadingBehaviorSubject$.next(true);
		this._currentAdmitRequestBehaviorSubject$.next(null);

		this._opdWrapperService
			.getAdmitRequests(this.opdRequestStateService.currentOPDVisit?.visitIdUlid as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoadingBehaviorSubject$.next(false);
				})
			)
			.subscribe({
				next: res => {
					this._admitRequestsBehaviorSubject$.next([]);
					if (res.length) {
						const isRecentItemStatusCancelled: boolean = res.at(-1)?.admitStatus?.name === "Cancelled" ? true : false;

						this._admitRequestsBehaviorSubject$.next(res);
						this.isShowAdmissionOrder = res.length > 0 ? false : true;
						this._currentAdmitRequestBehaviorSubject$.next(isRecentItemStatusCancelled ? {} : null);
						this.isShowAdmissionOrder = isRecentItemStatusCancelled;
					} else {
						this._currentAdmitRequestBehaviorSubject$.next({});
						this.isShowAdmissionOrder = res.length > 0 ? false : true;
					}
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _addNewAdmitRequests(): void {
		this.isLoadingBehaviorSubject$.next(true);

		const obsList$: Array<Observable<any>> = [];

		for (const value of this._admitRequestsBehaviorSubject$.value) {
			if (!value.id) {
				obsList$.push(
					this._opdWrapperService.addAdmitRequest(
						OpdDoctorAdmitRequestPayload.mapFromFormModel(
							this.opdRequestStateService.currentOPDVisit?.visitId as number,
							this.opdRequestStateService.currentOPDVisit?.visitIdUlid as string,
							this.opdRequestStateService.currentOPDVisit?.patientIdUlid as string,
							this.opdRequestStateService.currentOPDVisit?.patientId as string,
							this.opdRequestStateService.currentOPDVisit?.patientFullName as string,
							this.opdRequestStateService.currentOPDVisit?.institutionId as string ?? getCurrentInstitution(),
							this.opdRequestStateService.currentOPDVisit?.institutionName as string,
							this.opdRequestStateService.currentOPDVisit?.patientData.employeeId ?? "",
							value as FormGroup<IOpdDoctorAdmitRequestForm>["value"],
							this.getAdmissionOrderData(),
						)
					)
				);
			}
		}

		forkJoin(obsList$)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoadingBehaviorSubject$.next(false);
				})
			)
			.subscribe({
				next: res => {
					this._initialData();
					this._utilityService.showSnackBarCloseLabel("Admit Request Added Successfully");
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _updateAdmitRequest(admitRequestId: number, formData: FormGroup<IOpdDoctorAdmitRequestForm>["value"]): void {
		this.isLoadingBehaviorSubject$.next(true);

		this._opdWrapperService
			.updateAdmitRequest(
				this.opdRequestStateService.currentOPDVisit?.visitIdUlid as string,
				admitRequestId,
				OpdDoctorAdmitRequestPayload.mapFromFormModel(
					this.opdRequestStateService.currentOPDVisit?.visitId as number,
					this.opdRequestStateService.currentOPDVisit?.visitIdUlid as string,
					this.opdRequestStateService.currentOPDVisit?.patientIdUlid as string,
					this.opdRequestStateService.currentOPDVisit?.patientId as string,
					this.opdRequestStateService.currentOPDVisit?.patientFullName as string,
					this.opdRequestStateService.currentOPDVisit?.institutionId as string ?? getCurrentInstitution(),
					this.opdRequestStateService.currentOPDVisit?.institutionName as string,
					this.opdRequestStateService.currentOPDVisit?.patientData.employeeId ?? "",
					formData,
					this.isShowAdmissionOrder ? this.getAdmissionOrderData() : null,
				)
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoadingBehaviorSubject$.next(false);
				})
			)
			.subscribe({
				next: res => {
					this._initialData();
					this._utilityService.showSnackBarCloseLabel("Admit Request Updated Successfully");
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _openConfirmCancelDialog(admitRequestId: number): void {
		this._matDialog
			.open<AdmitRequestCancelDialogComponent, any, string>(AdmitRequestCancelDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
			})
			.afterClosed()
			.pipe(
				this.pickFirstOrUntil(),
				filter(Boolean),
				switchMap(res => {
					this.isLoadingBehaviorSubject$.next(true);

					return this._cancelAdmitRequest(admitRequestId, res);
				}),
				finalize(() => {
					this.isLoadingBehaviorSubject$.next(false);
				})
			)
			.subscribe({
				next: res => {
					this._initialData();
					this._utilityService.showSnackBarCloseLabel("Admit Request Cancel Successfully");
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _cancelAdmitRequest(admitRequestId: number, reasone: string): Observable<void> {
		return this._opdWrapperService.cancelAdmitRequest(
			this.opdRequestStateService.currentOPDVisit?.visitIdUlid as string,
			admitRequestId,
			new OpdDoctorAdmitRequestCancelPayload(reasone, reasone)
		);
  }

  public getAdmissionOrderData(){
	const payload:any = PatientOrderPayload.mapFromFormModel(this.admissionOrdersComponent?.patientOrderForm.getRawValue() as PatientOrderFormModel);
	const orderSet = IpdOrderSheetPayload.mapFromFormModel(this.admissionOrdersComponent?.patientOrderForm.getRawValue() as PatientOrderFormModel);
	Object.assign(payload,orderSet);
	if(payload.lab.items.length === 0) delete payload['lab'];
	if(payload.medication.items.length === 0) delete payload['medication'];
	if(payload.nutrition.items.length === 0) delete payload['nutrition'];
	if(payload.service.items.length === 0) delete payload['service'];
	if(payload.radiology.items.length === 0) delete payload['radiology'];
	if(payload.supply.items.length === 0) delete payload['supply'];
	if(payload?.custom?.items?.length === 0) delete payload['custom'];
	this.deleteExcept(payload, [
		"lab",
		"supply",
		"service",
		"medication",
		"radiology",
		"nutrition",
		"custom"
	]);
	return payload;
  }

  public deleteExcept(obj: any, keysToKeep: any) {
	for (let key in obj) {
		if (!keysToKeep.includes(key)) {
			delete obj[key];
		}
	}

	for (let key in obj) {
		if (Array.isArray(obj[key]) && obj[key].length === 0) {
			delete obj[key];
		}
	}
}
}
