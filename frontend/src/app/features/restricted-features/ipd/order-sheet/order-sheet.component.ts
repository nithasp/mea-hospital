import { ChangeDetectorRef, Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { VisitStatusEnum } from "@shared/enums/visit-status.enum";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";
import { PatientOrderForm, PatientOrderFormModel } from "@shared/models/forms/patient-order.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPlacedOrderSheetFilter } from "@shared/models/interfaces/filters/IPatientOrderFilter";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { IpdOrderSheetPayload } from "@shared/models/payload/ipd-order-sheet.payload";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { PreOrderViewModel } from "@shared/models/view/pre-order.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { compact, flatten } from "lodash";
import { finalize } from "rxjs";
import { PatientOrderCreateComponent } from "src/app/features/restricted-features/opd/opd-patient-info/patient-order/patient-order-create/patient-order-create.component";

@Component({
	selector: "app-order-sheet",
	templateUrl: "./order-sheet.component.html",
	styleUrls: ["./order-sheet.component.scss"]
})
export class OrderSheetComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("patientOrderCreateComp") patientOrderCreateComp: PatientOrderCreateComponent;
  @Output() orderPlaced = new EventEmitter<void>();

	public patientOrderForm: FormGroup<PatientOrderForm>;
	public placedPatientOrderForm: FormGroup<PatientOrderForm>;
	public isLoading: boolean = false;
	public isPlacedOrdersLoading: boolean = false;
	public isPreOrder: boolean = false;
	public preOrderId: number;
	public isOrderCancel: boolean = false;
	public resetCreateOrder: boolean = false;
	public masterTypes: IPageableData<IMasterData>;
	public staffTypes: IMasterData | undefined;
	public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	public severityList: IChipSet[] = [];
	public reOrderList: any;
	public blockOrderMedication: boolean;
	public medicationOrderConfirmationList: string[] = [];
	public selectedCatalogs: IChipSet[] = [];
	public currentIpdVisit: VisitViewModel = {} as any;
	public currentAdmissionDetail: any;
	public orderTypes: Array<AutoCompleteOption<any>> = [];
	public orderTypeColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[OrderTypeEnum.ONE_DAY]: StatusEnum.success,
			[OrderTypeEnum.CONTINUE]: StatusEnum.purple,
			[OrderTypeEnum.STATS]: StatusEnum.error,
			[OrderTypeEnum.HOME_MED]: StatusEnum.yellow
		})
	);
	public placedOrdersList: PatientOrderViewModel[] = [];
	public createdAt: string;
	public createdBy: string;
  readonly patientOrderTpeEnum = PatientOrderTpeEnum;
  public currentStaffDetails:any
  staff_uuid: string ;

	private placedOrdersFilter: ICommonFiltersV2 = {
		search_in: "lab,radiology,supply,service,medication,nutrition,custom",
		search_text: ""
	};
  public isViewOnly: boolean = false;
  public currentModule: string;

	constructor(
		private fb: FormBuilder,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private router: Router,
		private sharedWrapperService: SharedWrapperService,
		private _ipdRequestStateService: IPDRequestStateService,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private masterDataService: MasterDataService,
		private staffWrapperService: StaffWrapperService,
		private _cdr: ChangeDetectorRef,
    private authService:AuthenticationService,
		private _activatedRoute: ActivatedRoute,
	) {
		super();
	}

	get totalOrderCount(): number {
		const patientOrderFormValues = this.patientOrderForm.getRawValue();

		return (
			(patientOrderFormValues?.radiology?.items?.length ?? 0) +
			(patientOrderFormValues?.lab?.items?.length ?? 0) +
			(patientOrderFormValues?.procedure?.items?.length ?? 0) +
			(patientOrderFormValues?.supply?.items?.length ?? 0) +
			(patientOrderFormValues?.medication?.items?.length ?? 0) +
			(patientOrderFormValues?.nutrition?.items?.length ?? 0) +
			(patientOrderFormValues?.custom?.items?.length ?? 0)
		);
	}

	ngOnInit(): void {
		this.currentModule = this._activatedRoute.snapshot.data["source_module"];
    this._ipdRequestStateService._currentIPDAdmission$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.is_discharged) this.isViewOnly = true;
		});
    this.toggleSaveAllVisibility(!this.isViewOnly);
		this.currentIpdVisit = this._ipdRequestStateService.currentIPDVisit as VisitViewModel;
		this.currentAdmissionDetail = this._ipdRequestStateService.currentIPDAdmission;
		this.getEnumData();
		this.initializeForm();
		this.getSeverityList();
		this.getOutlets();
		this.getMasterTypes();
		this.getStaffTypes();
    this.currentStaffDetails=this.authService.currentUser;
    this.checkCurrentNurseVisit();
	}

  override ngOnDestroy(): void {
    super.ngOnDestroy();

    this.toggleSaveAllVisibility(true);
  }

  toggleSaveAllVisibility(isVisible: boolean) {
    const config = this._ipdRequestStateService.ipdConfig;
		if (config) {
			const newValue = { ...config, showSaveAll: isVisible };
			this._ipdRequestStateService.setComponentConfig(newValue);
		}
  }

	getEnumData(): void {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.ORDER_TYPE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.orderTypes = res ?? [];
				}
			});
	}

	public blockingOrder(eventData: boolean) {
		this.blockOrderMedication = eventData;
	}

	public medicationOrderConfirmation(testList: string[]) {
		this.medicationOrderConfirmationList = [...testList];
	}

	public setSelectedCatalog(event: IChipSet[]) {
		this.selectedCatalogs = [...event];
	}

	public getSeverityList() {
		this.sharedWrapperService
			.getSeverityChipSet({
				severity_module: "Radiology"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.severityList = response ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public getOutlets() {
		this.patientOrderWrapperService
			.getOutletAutoCompeleteOptions({
				page_no: 1,
				page_size: 100,
				is_active: 1,
				sort_as: "desc",
				sort_on: "updated_at"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => (this.outletsList = res?.content ?? []),
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public resetPlaceOrderForm() {
		this.initializeForm();
		this.resetCreateOrder = !this.resetCreateOrder;
		this.selectedCatalogs = [];
	}

	public cancelAdmissionOrder(mode:string){
		this.isOrderCancel = true;
		this.patientOrderWrapperService
			.cancelOrder(this.preOrderId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isOrderCancel = false))
			)
			.subscribe({
				next: res => {
					if (res) {
						//const successMessage = this.translocoService.translate("order_placed_successfully", {}, "opd");
						//this.utilityService.showSnackBarCloseLabel(successMessage.toString());
						this.isPreOrder = false;
						this.currentAdmissionDetail.pre_order = {} as PreOrderViewModel;
						this._ipdRequestStateService.setCurrentIPDAdmission(this.currentAdmissionDetail);
						this.initializeForm();
						this.resetCreateOrder = !this.resetCreateOrder;
						this.selectedCatalogs = [];
					}
          			if(mode === 'cancel') this.orderPlaced.emit();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	public placeOrder() {
		this.patientOrderForm.markAllAsTouched();
		if (this.patientOrderForm.invalid) {
			this.utilityService.scrollToError();
			this._cdr.markForCheck();
			return;
		}

		this.isLoading = true;
    const admission_id = this.currentAdmissionDetail.id;

		const payload = IpdOrderSheetPayload.mapFromFormModel(this.patientOrderForm.getRawValue() as PatientOrderFormModel);
    payload.admission_id = admission_id;
		payload.visit_uuid = this.currentAdmissionDetail.ipd_patient_visit.id_ulid;
		payload.nurse_uuid =this.staff_uuid

		this.patientOrderWrapperService
			.placePatientOrder(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					if (this.medicationOrderConfirmationList.length > 0) {
						this.showMedicationOrderConfirmation();

						this.medicationOrderConfirmationList = [];
					} else {
						const successMessage = this.translocoService.translate("order_placed_successfully", {}, "opd");
						this.utilityService.showSnackBarCloseLabel(successMessage.toString());
					}
					if(this.isPreOrder) this.cancelAdmissionOrder('cancel');
					this.resetPlaceOrderForm();
					this.fetchPlacedOrders();
          this.orderPlaced.emit();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	private getMasterTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.masterTypes = response;
				}
			});
	}

	private getStaffTypes() {
		this.staffWrapperService
			.getStaffType(true, StaffTypeEnum.NURSE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypes = response;
				}
			});
	}

	private initializeForm() {
		this.patientOrderForm = this.fb.group(new PatientOrderForm());

		this.patientOrderForm.patchValue({
			patient_id: Number(this.currentIpdVisit?.patientId) ?? this.currentAdmissionDetail.patient_id,
			patient_uuid: this.currentIpdVisit?.patientIdUlid ?? this.currentAdmissionDetail.patient_uuid,
			doctor_id: Number(this.currentIpdVisit?.doctor?.id),
			doctor_uuid: this.currentIpdVisit?.doctor?.idUlid ?? this.currentAdmissionDetail.doctor_uuid,
			visit_id: this.currentIpdVisit?.visitId,
			visit_uuid: this.currentIpdVisit?.visitIdUlid,
			hospital_uuid: this.currentIpdVisit?.institutionId ?? this.currentAdmissionDetail.hospital_uuid,
			organization_uuid: this.currentIpdVisit?.organizationIdUlid,
			department_uuid: this.currentIpdVisit?.deptIdUlid ?? this.currentAdmissionDetail.department_uuid,
			patient_type: VisitTypeEnum.IPD
		});

		if(Object.keys(this.currentAdmissionDetail?.pre_order).length > 0 &&
		this.currentAdmissionDetail.pre_order?.admit_order_placed !== VisitStatusEnum.CANCELLED){
			let orderData:any = this.currentAdmissionDetail?.pre_order;
			this.preOrderId = this.currentAdmissionDetail.id;
			this.isPreOrder = true;
			const result = {
				...orderData,
				organization_uuid: this.currentIpdVisit.organizationIdUlid,
				radiology: this.flattenArray(orderData.radiology),
				lab: this.flattenArray(orderData.lab),
				procedure: this.flattenArray(orderData.procedure),
				supply: this.flattenArray(orderData.supply),
				medication: this.flattenArray(orderData.medication),
				nutrition: this.flattenArray(orderData.nutrition),
				customs: this.flattenArray(orderData.customs)
			};
			this.patientOrderForm = PatientOrderFormModel.getMappedForm(result, this.patientOrderForm, PatientOrderTpeEnum.PATIENT_ORDER);
			this.patientOrderForm.controls.orderType?.setValue("Admit")
			this.patientOrderForm.updateValueAndValidity();
			setTimeout(() => {
				this.setSelectedCatalogs();
			}, TABLE_LOAD_DELAY);
		}

	}

	private showMedicationOrderConfirmation() {
		const confirmationMessageList = this.medicationOrderConfirmationList.filter(text => text !== "");
		const messages = confirmationMessageList.map((text, index) => `${index + 1}.) ${text}`);
		const successMessage = this.translocoService.translate("order_placed_successfully", {}, "opd");
		messages.unshift(successMessage);
		this.utilityService.showSnackBarCloseLabel(messages.toString());
	}

	private fetchPlacedOrders() {
		this.isPlacedOrdersLoading = true;

		this.placedOrdersList = [];

		this.patientOrderWrapperService
			.getPlacedPatientOrders(this.currentIpdVisit.visitIdUlid, this.placedOrdersFilter)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isPlacedOrdersLoading = false))
			)
			.subscribe({
				next: res => {
					if (res) {
						this.placedOrdersList = res.content ?? [];
						this.placedOrdersList.forEach(row => {
							if (row.procedure.length > 0) {
								row.procedure.forEach(procedure => {
									procedure.order_no = row.order_no;
								});
							}
						});

						const result = {
							...this.placedOrdersList[0],
							organization_uuid: this.currentIpdVisit.organizationIdUlid,
							radiology: this.flattenArray(this.placedOrdersList.map(row => row.radiology)),
							lab: this.flattenArray(this.placedOrdersList.map(row => row.lab)),
							procedure: this.flattenArray(this.placedOrdersList.map(row => row.procedure)),
							supply: this.flattenArray(this.placedOrdersList.map(row => row.supply)),
							medication: this.flattenArray(this.placedOrdersList.map(row => row.medication)),
							nutrition: this.flattenArray(this.placedOrdersList.map(row => row.nutrition))
						};

						this.createdAt = result.created_at ?? "";
						this.createdBy = result.created_by_name ?? "";

						try {
							this.placedPatientOrderForm = PatientOrderFormModel.getMappedForm(result, null, PatientOrderTpeEnum.ORDER_SHEET);
						} catch (error) {
							console.error(error);
						}
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}

	private setSelectedCatalogs() {
		if (this.patientOrderCreateComp) {
		  this.patientOrderCreateComp.catalogChips.forEach(row => {
			if (row.id === "radiology" && this.patientOrderForm.controls.radiology.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}

			if (row.id === "lab" && this.patientOrderForm.controls.lab.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}

			if (row.id === "supply" && this.patientOrderForm.controls.supply.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}

			if (row.id === "procedure_service" && this.patientOrderForm.controls.procedure.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}

			if (row.id === "medication" && this.patientOrderForm.controls.medication.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}

			if (row.id === "nutrition" && this.patientOrderForm.controls.nutrition.controls.items.length) {
			  this.patientOrderCreateComp.catalogClicked(row);
			}

			if (row.id === "custom" && this.patientOrderForm.controls.custom.controls.items.length) {
				this.patientOrderCreateComp.catalogClicked(row);
			  }
		  });
		}
	  }
    checkCurrentNurseVisit(){
      if(this.currentStaffDetails.isDoctor===false && this.currentStaffDetails.isSuperAdmin===false){
       return this.staff_uuid =this.currentStaffDetails.staffIdUlid;
      }
      else{
        return this.staff_uuid='';
      }
    }
}
