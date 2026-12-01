import { finalize, forkJoin, of, Subject, Subscription } from "rxjs";
import moment from "moment";

import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { PatientManagementConsultsForm } from "@shared/models/forms/paitent-management-consults";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { PatientManagementConsultsPayload } from "@shared/models/payload/paitent-management-consults.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ConsultationListComponent, consultStatusEnum } from "./consultation-list/consultation-list.component";
import { ConsultationViewComponent } from "./consultation-view/consultation-view.component";
import { ConsultationService } from "./consultation.service";
import { getCurrentLocalDateTime } from "@shared/functions";
import { ActivatedRoute } from "@angular/router";

export enum ConsultsTypeEnum {
	BEDSIDE = "Bed Side",
	OPD = "OPD"
}

@Component({
	selector: "app-consultation",
	templateUrl: "./consultation.component.html",
	styleUrls: ["./consultation.component.scss"]
})
export class ConsultationComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("department") department: SelectComponent;
	@ViewChild("doctor") doctor: SelectComponent;
	@ViewChild("doctorOPD") doctorOPD: SelectComponent;
	@ViewChild("station") station: SelectComponent;
	@ViewChild("reason") reason: SelectComponent;
	@ViewChild("consultationList") consultationList: ConsultationListComponent;
	@ViewChild(ConsultationViewComponent, { static: false })
	private consultationViewChild: ConsultationViewComponent;

	@Input() userType: any;

	private subscriptions: Subscription = new Subscription();
	private refreshConsultList$ = new Subject<void>();

	public consultsManagementFormGroup: FormGroup<PatientManagementConsultsForm>;
	public organizationId: string;
	public isViewMode: boolean = false;
	public isLoading: boolean;
	public isEnumDataLoading: boolean = false;
	public showConsultationView: boolean = false;
	public stationType: number;
	public facilityResourceType: number;
	public isDepartmentReset: boolean = false;
	public isStationReset: boolean = false;
	public isDoctorReset: boolean = false;
	private timeout: any;
  public currentDoctor:any
    public todayDate:string= getCurrentLocalDateTime()

	admissionId: number;
	currentAdmissionDetails: any;
	patientFiltersData: any;
	isEdit: boolean;
	editData: any;
	viewData: any = {};
	isNotEmpty: boolean;
	currentUserAccess: string;
	currentStaffUserAccess: string;
	physicalTherapistReason: AutoCompleteOption<any>[] = [];
	isUpdating: boolean = false;
	receivedConsultationData: any;
  isdoctorNotSelected: boolean;
  isViewOnly: boolean = true;

	// public statusEnum: consultStatusEnum;

	constructor(
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private ipdRequestStateService: IPDRequestStateService,
		private patientManagementWrapperService: PatientManagementWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private masterDataService: MasterDataService,
		private opdWrapperService: OpdWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private consultationService: ConsultationService,
		private cdr: ChangeDetectorRef,
    private activatedRoute: ActivatedRoute,
	) {
		super();
	}

	consultsType: IRadio[] = [
		{
			value: ConsultsTypeEnum.BEDSIDE,
			label: ConsultsTypeEnum.BEDSIDE,
			checked: true
		},
		{
			value: ConsultsTypeEnum.OPD,
			label: ConsultsTypeEnum.OPD
		}
	];
	consultsTypeEnum = ConsultsTypeEnum;
	consultSeverity: IRadio[] = [];
	isEnumLoading: boolean;

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: data => {
					if (!data?.idUlid) {
						return;
					}
					this.organizationId = data?.idUlid;
				}
			});
	}

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([facilityResp, nurseResp]) => {
					this.facilityResourceType = facilityResp.items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = nurseResp.items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	public getEnumData() {
		this.isEnumLoading = true;
		const consultPriority: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.CONSULTATION_TYPE };
		const therapistReason: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.CONSULT_PHYSICAL_THERAPIST_REASON };
		const statusForPriority: Map<string, string> = new Map(
			Object.entries({
				Normal: "success",
				Urgent: "danger",
				Emergency: "error"
			})
		);
		forkJoin([
			this.sharedWrapperService.getEnumType(consultPriority),
			this.sharedWrapperService.getEnumType(therapistReason)
		]).subscribe({
			next: ([consultPriority, therapistReason]) => {
				this.consultSeverity = consultPriority.map(({ value, id }) => {
					const label = value.toString();
					return { label: label, value: id, status: statusForPriority.get(label) };
				});
				this.consultSeverity[0].checked = true;
				this.consultsManagementFormGroup?.controls?.consultation_type?.setValue(this.consultSeverity[0]?.label ?? "");

				this.physicalTherapistReason = therapistReason;
			},
			complete: () => (this.isEnumLoading = false)
		});
	}

	ngOnInit(): void {
		this.getCompanyDetails();
		this.getFacilityStationTypeEnum();
		this.getEnumData();

		this.authenticationService.currentUser$.pipe(this.pickFirstOrUntil()).subscribe(res => {
			this.currentStaffUserAccess = res.staffIdUlid;
			this.currentUserAccess = res.idUlid;
		});

		this.ipdRequestStateService._currentIPDAdmission$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {

				this.currentAdmissionDetails = res;
                this.currentDoctor=res?.doctor_uuid
				this.admissionId = res?.id;
				this.patientFiltersData = {
					patient_admission_id: this.admissionId,
					patient_uuid: this.currentAdmissionDetails.patient_uuid
				};
			}
		});

		this.consultsManagementFormGroup = this.fb.group<PatientManagementConsultsForm>(
			new PatientManagementConsultsForm()
		);
		this.consultsManagementFormGroup.controls.consultation_to.setValue(this.selectedType);
    this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
	}

	getConsultsData(receivedData?: any) {
    this.isdoctorNotSelected=receivedData.isdoctorNotSelected
		if (receivedData) {
			this.isNotEmpty = true;
			this.isEdit = false;
			this.showConsultationView = true;

			this.receivedConsultationData = receivedData;

			this.cdr.detectChanges();
			if (receivedData.isEdit && receivedData.status.name === consultStatusEnum.REQUESTED && !receivedData.isdoctorNotSelected) {
				this.onReset();
				this.consultsManagementFormGroup.patchValue({
					patient_admission_ids: receivedData.patient_admission_ids,
					consultation_to: receivedData.consults_to,
					consultation_type: receivedData.consults_type,
					station_uuid: receivedData.station_uuid,
					station_name: receivedData.station_name,
					department_uuid: receivedData.department_uuid,
					department_name: receivedData.department_name,
					doctor_uuid: receivedData.doctor_uuid,
					doctor_name: receivedData.doctor_name,
					start_date: moment(receivedData.date, "DD-MM-YYYY HH:mm").toDate(),
					start_time: receivedData.date ? receivedData.date.split(" ")[1] : "",
					primary_consult_note: receivedData.primary_consult_note ? receivedData.primary_consult_note.doctor_note : "",
					consult_physical_therapist: receivedData.consult_physical_therapist,
					consult_physical_therapist_reason_id: receivedData?.consult_physical_therapist_reason?.id ?? "",
					other_consult_note: receivedData.other_consult_note ? receivedData?.other_consult_note.doctor_note : ""
				});

				this.consultSeverity = this.consultSeverity.map(item => ({
					...item,
					checked: item.label === receivedData.consults_type
				}));

				this.consultsType = this.consultsType.map(item => ({
					...item,
					checked: item.value === receivedData.consults_to
				}));

				this.isEdit = true;
				this.isViewMode = false;
				this.editData = receivedData;
			}
      else if (receivedData && receivedData.isdoctorNotSelected) {
				this.isViewMode = true;
				this.viewData = receivedData;
        this.consultsManagementFormGroup.patchValue({
					patient_admission_ids: receivedData.patient_admission_ids,
					consultation_to: receivedData.consults_to,
					consultation_type: receivedData.consults_type,
					station_uuid: receivedData.station_uuid,
					station_name: receivedData.station_name,
					department_uuid: receivedData.department_uuid,
					department_name: receivedData.department_name,
					doctor_uuid: receivedData.doctor_uuid,
					doctor_name: receivedData.doctor_name,
					start_date: moment(receivedData.date, "DD-MM-YYYY HH:mm").toDate(),
					start_time: receivedData.date ? receivedData.date.split(" ")[1] : "",
					primary_consult_note: receivedData.primary_consult_note ? receivedData.primary_consult_note.doctor_note : "",
					consult_physical_therapist: receivedData.consult_physical_therapist,
					consult_physical_therapist_reason_id: receivedData?.consult_physical_therapist_reason?.id ?? "",
					other_consult_note: receivedData.other_consult_note ? receivedData?.other_consult_note.doctor_note : ""
				});

				this.consultSeverity = this.consultSeverity.map(item => ({
					...item,
					checked: item.label === receivedData.consults_type
				}));

				this.consultsType = this.consultsType.map(item => ({
					...item,
					checked: item.value === receivedData.consults_to
				}));

			}
       else if (receivedData) {
				this.isViewMode = true;
				this.viewData = receivedData;
			} else {
				this.viewData = false;
			}
		} else {
			this.showConsultationView = false;
		}

		this.timeout = setTimeout(() => {
			this.department?.loadDataFromServer();
			this.station?.loadDataFromServer();
			this.doctor?.loadDataFromServer();
			this.doctorOPD?.loadDataFromServer();
		}, 1000);
	}

	public onDepaermentInitialValueSet(data?: any): void {
		this.department?.loadDataFromServer();
		if (data) {
			this.consultsManagementFormGroup.controls.department_uuid.setValue(data.value as string);
			this.consultsManagementFormGroup.controls.department_uuid.setValue(data.id);
		}
	}

	public onstationInitialValueSet(data?: any): void {
		this.station?.loadDataFromServer();
		if (data) {
			this.consultsManagementFormGroup.controls.department_uuid.setValue(data.value as string);
			this.consultsManagementFormGroup.controls.department_uuid.setValue(data.id);
		}
	}

	public ondoctorInitialValueSet(data?: any): void {
		this.doctor?.loadDataFromServer();
		this.doctorOPD?.loadDataFromServer();
		if (data) {
			this.consultsManagementFormGroup.controls.doctor_uuid.setValue(data.value as string);
			this.consultsManagementFormGroup.controls.doctor_uuid.setValue(data.id);
		}
	}

	usageTypeChangeHandler(type: any) {
		this.consultsType = this.consultsType.map(item => ({ ...item, checked: item.value === type }));
		this.onReset();
		this.consultsManagementFormGroup.controls.consultation_to.setValue(this.selectedType);
		this.getEnumData();
	}

	priorityTypeChanges(typeId: any) {
		const type = this.consultSeverity.find(data => data.value === typeId)?.label || "";
		this.consultsManagementFormGroup.controls.consultation_type.setValue(type);
	}

	isConsultPhysicalChanges(isCins: any) {}

	departmentSelectionChanges(data: any) {
		this.consultsManagementFormGroup.controls.department_name.setValue(data.value);
		this.isDoctorReset = !this.isDoctorReset;
		this.isStationReset = !this.isStationReset;
		this.station?.loadDataFromServer();
		this.doctor?.loadDataFromServer();
		this.doctorOPD?.loadDataFromServer();
	}

	stationSelectionChanges(data: any) {
		this.consultsManagementFormGroup.controls.station_name.setValue(data.value);
	}

	doctorsSelectionChanges(data: any) {
		this.consultsManagementFormGroup.controls.doctor_name.setValue(data.value);
	}

	public departmentApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (this.consultsManagementFormGroup.controls.department_uuid.value) {
			pageConfig.q.selectedIdOnTop = [this.consultsManagementFormGroup.controls.department_uuid.value];
		}
		pageConfig.q.filters = { department: search };
		pageConfig.q.searches = { ...pageConfig.q.searches, department: search };
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public stationApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};

		if (this.consultsManagementFormGroup.controls.department_uuid.value)
			pageConfig.q.filters.departmentIdUlids = [this.consultsManagementFormGroup.controls.department_uuid.value];

		if (!this.consultsManagementFormGroup.controls.department_uuid.value) return of([]);
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		if (this.consultsManagementFormGroup.controls.doctor_uuid.value) {
			pageConfig.q.selectedIdOnTop = [this.consultsManagementFormGroup.controls.doctor_uuid.value];
		}
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { status: true };
		if (this.consultsManagementFormGroup.controls.department_uuid.value)
			pageConfig.q.filters.department = this.consultsManagementFormGroup.controls.department_uuid.value;
		if (!this.consultsManagementFormGroup.controls.department_uuid.value) return of([]);
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe();
	};

	public onUpdateConsult() {
    if (this.consultsManagementFormGroup.invalid) {
      this.consultsManagementFormGroup.markAllAsTouched();
			return;
		}
		this.isUpdating = true;

		const payload = PatientManagementConsultsPayload.mapFromFormModel(
			this.consultsManagementFormGroup.getRawValue() as any
		);

		const consultsIds = this.consultsManagementFormGroup.controls.patient_admission_ids.value;
		if (consultsIds) {
			this.patientManagementWrapperService
				.updateConsults(payload, consultsIds)
				.pipe(
					this.pickUntil(),
					finalize(() => (this.isUpdating = false))
				)
				.subscribe({
					next: res => {
						const message = this.translocoService.translate("Consultation has been update successfully", {}, "ipd");
						this.utilityService.showSnackBarCloseLabel(message, "success");
						this.onReset();
						this.consultationService.refreshConsultations();
						this.isEdit = false;
					},
					error: err => {
						console.error("Error saving consultation", err);
						const errorMessage = this.translocoService.translate(
							"Failed to update the consultation. Please try again.",
							{},
							"ipd"
						);
						this.utilityService.showSnackBarCloseLabel(err.error?.data ?? errorMessage, "error");
					}
				});
		}
	}

	public onSaveAll() {
		this.consultsManagementFormGroup.controls.patient_admission_ids.setValue(this.admissionId);
    if (this.consultsManagementFormGroup.invalid) {
      this.consultsManagementFormGroup.markAllAsTouched();
			return;
		}
		const payload = PatientManagementConsultsPayload.mapFromFormModel(
			this.consultsManagementFormGroup.getRawValue() as any
		);

		this.patientManagementWrapperService
			.createConsults(payload)
			.pipe(this.pickUntil())
			.subscribe({
				next: res => {
					const message = this.translocoService.translate("Consultation has been saved successfully", {}, "ipd");
					this.utilityService.showSnackBarCloseLabel(message, "success");
					this.onReset();
					this.consultationService.refreshConsultations();
				},
				error: err => {
					console.error("Error saving consultation", err);
					const errorMessage = this.translocoService.translate(
						"Failed to save the consultation. Please try again.",
						{},
						"ipd"
					);
					this.utilityService.showSnackBarCloseLabel(err.error?.data ?? errorMessage, "error");
				}
			});
	}

	exitViewMode() {
		this.isViewMode = false;
	}

	public onReset() {
		this.consultsManagementFormGroup.reset();
		this.reason?.resetState();
		this.isEdit = false;

		this.selectedType === this.consultsTypeEnum.BEDSIDE;
		this.consultsManagementFormGroup.controls.consultation_to.setValue(this.selectedType);
    this.consultsManagementFormGroup?.controls?.consultation_type?.setValue(this.consultSeverity[0]?.label ?? "");
	}

	override ngOnDestroy(): void {
		this.subscriptions.unsubscribe();
		clearTimeout(this.timeout);
	}

	consultPhysicalReasonChanges($event: any) {
		this.consultsManagementFormGroup.controls.consult_physical_therapist_reason.setValue($event.value);
	}

	get selectedType() {
		return this.consultsType.find(item => item.checked)?.value;
	}

	handleNoteUpdate(updatedNote?: any) {
		this.viewData = {
			...this.viewData,
			other_consult_note: updatedNote.other_consult_note
		};
	}

	public onUpdateSecoundaryConsult() {
		this.consultationViewChild.emitNoteChanges();
		this.isUpdating = true;
		if (this.viewData) {
			this.consultsManagementFormGroup.patchValue({
				patient_admission_ids: this.viewData.patient_admission_ids,
				other_consult_note: this.viewData.other_consult_note
			});
		}
		const consultsIds = this.viewData.patient_admission_ids;
		const consultPayload = {
			other_consult_note: this.viewData.other_consult_note
		};

		this.patientManagementWrapperService
			.updateSecondaryDoctorConsults(consultPayload, consultsIds)
			.pipe(this.pickUntil())
			.subscribe({
				next: res => {
					const message = this.translocoService.translate("Consultation has been update successfully", {}, "ipd");
					this.utilityService.showSnackBarCloseLabel(message, "success");
					this.isUpdating = false;
					this.onReset();
					this.isViewMode = false;
					this.consultationService.refreshConsultations();
				},
				error: err => {
					console.error("Error update consultation", err);
					const errorMessage = this.translocoService.translate(
						"Failed to update the consultation. Please try again.",
						{},
						"ipd"
					);
					this.utilityService.showSnackBarCloseLabel(errorMessage, "error");
				}
			});
	}

	reloadConsultationList() {
		if (this.consultationList) {
			this.consultationList.getConsultList();
			this.cdr.markForCheck();
		}
	}
  onDoctorUpdated(data: any) {
    this.consultsManagementFormGroup.controls.doctor_uuid.setValue(data.id)
    this.consultsManagementFormGroup.controls.doctor_name.setValue(data.name)
  }
}
