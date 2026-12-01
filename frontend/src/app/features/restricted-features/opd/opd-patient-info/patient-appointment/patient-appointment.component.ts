import { filter, finalize, forkJoin, merge, Subject } from "rxjs";

import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, MODAL_WIDTH_XS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { PreOrderFormModel } from "@shared/models/forms/appointment-pre-order.form";
import { PatientAppointmentForm, PatientAppointmentFormModel } from "@shared/models/forms/patient-appointment.form";
import { PatientOrderForm } from "@shared/models/forms/patient-order.form";
import { IPatientAppointmenrFilter } from "@shared/models/interfaces/filters/IPatientAppointmentFilter";
import { PatientAppointmentPayload } from "@shared/models/payload/patient-appointment.payload";
import { PatientAppointmentViewModel } from "@shared/models/view/patient-appointment.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientAppointmentWrapperService } from "@shared/services/local-services/wrapper/patient-appointment-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { AppointmentCancelComponent } from "./appointment-cancel/appointment-cancel.component";
import { AppointmentListEditComponent } from "./appointment-list-edit/appointment-list-edit.component";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { DiagnosisViewModel } from "@shared/models/view/examination-note.view";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { IpdAdmissionNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-admission-note-wrapper.service";
import { PatientAppointmentStatusEnum } from "@shared/enums/patient-appointment.enum";
import { AppointmentCreateFormComponent } from "./appointment-create-form/appointment-create-form.component";

@Component({
	selector: "app-patient-appointment",
	templateUrl: "./patient-appointment.component.html",
	styleUrls: ["./patient-appointment.component.scss"]
})
export class PatientAppointmentComponent extends BaseComponent implements OnInit {
	@ViewChild("appointmentListEditComponent") appointmentListEditComponent: AppointmentListEditComponent;
	@ViewChild("appointmentCreateEditComponent") appointmentCreateEditComponent: AppointmentCreateFormComponent;
	isViewOnly: boolean = true;

	public formState$: Subject<{ isReset?: boolean; isUpdate?: boolean }> = new Subject<{
		isReset?: boolean;
		isUpdate?: boolean;
	}>();

	public visitDetail: VisitViewModel;
	public isLoading: boolean = true;
	public patientAppointmentForm: FormGroup<PatientAppointmentForm>;
	public patientOrderForm: FormGroup<PatientOrderForm>;

	public patientAppointmentsByVisits: PatientAppointmentViewModel[] = [];
	public createAppointmentPayload: Array<PatientAppointmentPayload> = [];

	public appointmentTypeOptions: Array<AutoCompleteOption<any>>;
	public appointmentSourceOptions: Array<AutoCompleteOption<any>>;
	public leadSourceOptions: Array<AutoCompleteOption<any>>;
	public selectedPatientAppIndex: number = -1;
	public pageConfig: IPatientAppointmenrFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	} as IPatientAppointmenrFilter;
	public loadingListTable = false;
	private currentRoute: string;
  public reloadTimeSlot: boolean = false;
  public principalDiagnosis: DiagnosisViewModel | null;
  appointmentStatus: AutoCompleteOption<any>[];

	constructor(
		public fb: FormBuilder,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private patientAppointmentWrapperService: PatientAppointmentWrapperService,
		private matDialog: MatDialog,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
    private opdWrapperService: OpdWrapperService,
    private _ipdAdmissionNoteWrapperService: IpdAdmissionNoteWrapperService,
	) {
		super();
	}

	ngOnInit(): void {
		this.currentRoute = this.router.routerState.snapshot.url;
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
			.pipe(filter(Boolean), this.pickUntil())
			.subscribe(res => {
				this.visitDetail = res;
				this.initiatePage();
			});

		this.getAppointmentEnum();
    this.getExaminationNote();

		this.ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.isSaveAllTriggered) this.onSaveAll();
		});
	}

	private initiatePage() {
		this.getCurrentVisitAppointments();
		this.patientAppointmentForm = this.fb.group<PatientAppointmentForm>(new PatientAppointmentForm());
		this.patientOrderForm = this.fb.group(new PatientOrderForm());
	}

	private getAppointmentEnum() {
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.APPOINTMENT_TYPE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.LEAD_SOURCE_APT }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.APPOINTMENT_SOURCE }),
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS })

		])
			.pipe()
			.subscribe({
				next: ([appoinmentType, leadSource, appoinmentSource,appointmentStatus]) => {
					this.appointmentTypeOptions = appoinmentType ?? [];
					this.leadSourceOptions = leadSource ?? [];
					this.appointmentSourceOptions = appoinmentSource ?? [];
          this.appointmentStatus = appointmentStatus ?? [];
				}
			});
	}

	public editEventEmit(selectedPatientApp: any, selectedPatientAppIndex: number) {
    this.reloadTimeSlot = !this.reloadTimeSlot;
		this.selectedPatientAppIndex = selectedPatientAppIndex;
		let mappedData = PatientAppointmentFormModel.mapFromViewModel(selectedPatientApp);
		if(selectedPatientApp.appointment_status.name == PatientAppointmentStatusEnum.MISSED) {
			mappedData = {
				...mappedData,
				id: null,
				appointment_date: null,
				appointment_start_time: null,
				appointment_end_time: null,
				schedule_doctor_id: null,
				schedule_station_id: null,
			} as any;
			this.appointmentCreateEditComponent.isRecreate = true;
			this.selectedPatientAppIndex = -1;
		} else this.appointmentCreateEditComponent.isRecreate = false;
		this.patientAppointmentForm.patchValue(mappedData as any);

		if (selectedPatientApp.id) {
			this.patchPreOrderForm(selectedPatientApp);
		} else {
			this.patientOrderForm = PreOrderFormModel.getMappedFromForm(selectedPatientApp["patientOrderFormValue"]);
			this.patientOrderForm.updateValueAndValidity();
		}

		setTimeout(() => {

			this.formState$.next({ isUpdate: true });
		}, 600);
	}

	public deleteEventEmit(selectedPatientApp: PatientAppointmentViewModel, selectedPatientAppIndex: number) {
		if (selectedPatientApp.id) {
			this.openCancelAppointment(selectedPatientApp);
		} else {
			this.createAppointmentPayload.splice(selectedPatientAppIndex, 1);
			this.patientAppointmentsByVisits.splice(selectedPatientAppIndex, 1);
		}
	}

	public appointmentListEditEmit(selectedPatientApp: PatientAppointmentViewModel) {
		let mappedData = PatientAppointmentFormModel.mapFromViewModel(selectedPatientApp);
		this.appointmentListEditComponent.toggleDrawer();
		this.appointmentListEditComponent.enableFormComponent = true;
		this.appointmentListEditComponent.selectedPatientAppIndex = 1;
		this.appointmentListEditComponent.patientAppointmentForm = this.fb.group<PatientAppointmentForm>(
			new PatientAppointmentForm()
		);
		this.appointmentListEditComponent.patientOrderForm = PreOrderFormModel.getMappedForm(
			selectedPatientApp.pre_order_request
		);

		setTimeout(() => {
			this.appointmentListEditComponent.patientOrderForm.updateValueAndValidity();

			if(selectedPatientApp.appointment_status.name == PatientAppointmentStatusEnum.MISSED) {
				mappedData = {
					...mappedData,
					id: null,
					appointment_date: null,
					appointment_start_time: null,
					appointment_end_time: null,
					schedule_doctor_id: null,
					schedule_station_id: null,
				} as any;
				this.appointmentListEditComponent.isRecreate = true;
			} else this.appointmentListEditComponent.isRecreate = false;

			this.appointmentListEditComponent.patientAppointmentForm.patchValue(mappedData as any);
			this.appointmentListEditComponent.formState$.next({ isUpdate: true });
			this.appointmentListEditComponent.appointmentTypeOptions = this.appointmentTypeOptions;
			this.appointmentListEditComponent.appointmentSourceOptions = this.appointmentSourceOptions;
			this.appointmentListEditComponent.leadSourceOptions = this.leadSourceOptions;
		}, 600);
	}

	public submitPatientAppointment(event: { payload: PatientAppointmentPayload; patientOrderFormValue: any }) {
		if (this.selectedPatientAppIndex >= 0 && event?.payload.id) {
			this.updatePatientAppointment(event?.payload);
		} else if (this.selectedPatientAppIndex >= 0) {
			this.selectedPatientAppIndex = -1;
			this.createAppointmentPayload.splice(this.selectedPatientAppIndex, 1, event.payload);
			this.patientAppointmentsByVisits.splice(this.selectedPatientAppIndex, 1, this.convertPayloadToView(event));
		} else {
			this.createAppointmentPayload.push(event.payload);
			this.patientAppointmentsByVisits.unshift(this.convertPayloadToView(event));
		}
	}

	public patientAppointmentListRefresh() {
		this.getCurrentVisitAppointments();
		this.loadingListTable = true;

		setTimeout(() => {
			this.loadingListTable = false;
		}, 500);
	}

	public onSaveAll() {
		if (this.createAppointmentPayload.length) {
			this.createPatientAppointment();
		}
	}

	public getCurrentVisitAppointments(isFormReset = false): void {
		this.pageConfig.patient_uuid = this.visitDetail.patientIdUlid;
		this.pageConfig.parent_visit_uuid = this.visitDetail.visitIdUlid;

		this.patientAppointmentWrapperService
			.getPatientAppointments(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.selectedPatientAppIndex = -1;
					isFormReset ? this.formState$.next({ isReset: true }) : "";
					this.patientAppointmentsByVisits = response.content ?? [];
          this.patientAppointmentsByVisits.forEach((visit) => {
            if(!visit.patient_uuid){
              visit.patient_uuid = this.visitDetail.patientIdUlid;

            }})
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	public openPrintModal(patientApp: PatientAppointmentViewModel) {
		const dialogRef = this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printPatientAppointmentReport,
				filters: {
					id: patientApp.id
				}
			}
		});
	}

	public printPatientAppointmentReport = (filters: { id: number; language: number }) => {
		return this.patientAppointmentWrapperService.printPatientAppointmentReport(filters);
	};

	public openCancelAppointment(patientApp: PatientAppointmentViewModel) {
		this.matDialog
			.open(AppointmentCancelComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_XS,
				height: "350px",
				data: { apppointmentId: patientApp.id }
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: resp => {
					if (resp) {
						this.patientAppointmentListRefresh();
					}
				}
			});
	}

	private createPatientAppointment() {
		this.isLoading = true;
		this.patientAppointmentWrapperService
			.createPatientAppointment(this.createAppointmentPayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.createAppointmentPayload = [];
					this.getCurrentVisitAppointments(true);
					const message = this.translocoService.translate("appointment_created_successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this.utilityService.displayErrorSnackbar(err?.error?.data)
			});
	}

	private updatePatientAppointment(payload: PatientAppointmentPayload) {
		this.isLoading = true;
		this.patientAppointmentWrapperService
			.updatePatientAppointment(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.getCurrentVisitAppointments(true);
					const message = this.translocoService.translate("appointment_updated_successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this.utilityService.displayErrorSnackbar(err?.error?.data)
			});
	}

	private convertPayloadToView(event: {
		payload: PatientAppointmentPayload;
		patientOrderFormValue: any;
	}): PatientAppointmentViewModel {
		const viewData = {
			...event.payload,
			appointment_type: { id: event.payload.appointment_type } as any,
			appointment_source: { id: event.payload.appointment_source } as any,
			appointment_status: {} as any,
			lead_source: { id: event.payload.lead_source } as any,
			patientOrderFormValue: event.patientOrderFormValue
		};

		return viewData as any;
	}

	private patchPreOrderForm(viewData: PatientAppointmentViewModel) {
		this.patientOrderForm = PreOrderFormModel.getMappedForm(viewData.pre_order_request);
		this.patientOrderForm.updateValueAndValidity();
	}

  public getExaminationNote(): void {
    if(!this.visitDetail?.idUlid) return;

    if(this.ipdRequestStateService?.currentIPDAdmission?.an) {
      this._ipdAdmissionNoteWrapperService
        .getPhysicalExamAndHistory(this.ipdRequestStateService?.currentIPDAdmission?.an)
        .pipe(
          this.pickFirstOrUntil()
        )
        .subscribe({
          next: response => {
            this.principalDiagnosis = response[0]?.diagnosis?.find(_d => _d.diagnosis_type_name == DiagnosisTypeEnum.PRINCIPAL_DIAGNOSIS) ?? null;
          },
          error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
        });
    } else {
      this.opdWrapperService
        .getExaminationNote(this.visitDetail?.visitIdUlid)
        .pipe(
          this.pickFirstOrUntil()
        )
        .subscribe({
          next: response => {
            this.principalDiagnosis = response?.diagnosis?.find(_d => _d.diagnosis_type_name == DiagnosisTypeEnum.PRINCIPAL_DIAGNOSIS) ?? null;
          },
          error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
        });
    }

	}
}
