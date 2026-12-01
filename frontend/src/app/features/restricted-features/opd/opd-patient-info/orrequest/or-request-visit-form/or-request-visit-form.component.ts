import { EMPTY, forkJoin } from "rxjs";

import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { DEFAULT_PAGE_SIZE, MAX_MODAL_WIDTH, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { ORRequestForm } from "@shared/models/forms/or-request.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2, ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ORAnesthetist, ORCoSurgeon } from "@shared/models/interfaces/http/IORRequest";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientCertificateAndFormsWrapperService } from "@shared/services/local-services/wrapper/patient-certificate-and-forms-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { Room } from "@ui/schedule-calendar/model/schedule-calendar.model";

import { RoomViewDialogComponent } from "./room-view-dialog/room-view-dialog.component";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";

@Component({
	selector: "app-or-request-visit-form",
	templateUrl: "./or-request-visit-form.component.html",
	styleUrls: ["./or-request-visit-form.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrRequestVisitFormComponent extends BaseComponent implements OnInit {
	@ViewChild("department") department: SelectComponent;
	@ViewChild("nurseStation") nurseStation: SelectComponent;
	@ViewChild("surgeonSelect") surgeonSelect: SelectComponent;
	@ViewChild("coSurgeonSelect") coSurgeonSelect: SelectComponent;
	@ViewChild("categorySelect") categorySelect: SelectComponent;
	@ViewChild("anesthetists") anesthetists: SelectComponent;
	@ViewChild("anesType") anesType: SelectComponent;

	public currentPatientVisit: VisitViewModel;
	public selectedRoomObj: Room;
	diagnosisEnum = DiagnosisTypeEnum;

	@Input() orRequestSingleForm: FormGroup<ORRequestForm>;
	@Input() isViewOnly: boolean = false;
	@Output() addFormClicked: EventEmitter<void> = new EventEmitter();
	@Output() onUpdateORRequest = new EventEmitter<ORRequestForm>();
	@Output() diagnosisDataUpdated = new EventEmitter<any>();

	public isEnumLoading: boolean = false;
	public requestTypeData: IRadio[] = [];
	public priorityData: IRadio[] = [];
	public consentFormTypeData = [
		{
			value: 0,
			label$: this.translocoService.selectTranslate("attach_consent_form", {}, "opd"),
			checked: true
		}
		// {
		// 	value: 1,
		// 	label$: this.translocoService.selectTranslate("select_form", {}, "opd"),
		// 	checked: false
		// }
	];
	public departmentID: string;
	public hospitalID: string;
	public isEnumDataLoading: boolean;
	public facilityResourceType: number;
	public stationType: number;
	public isOrganizationLoading: boolean;
	public organizationId: string;
	public subCategory_parent_id: number;
	public certificateFormsLink: string;
	public selectedCoSurgeonData: ORCoSurgeon[];
	public selectedAnesthetistData: ORAnesthetist[];
	public selectedAnesTypeData: any[];
	public selectedORRequestType: string | undefined = "";
	public categoryFilter: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		module: "patient_order_or",
		type: "request"
	};

	public subCategoryFilter: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};
	public hourControl: FormControl<number> = new FormControl();
	public minuteControl: FormControl<number> = new FormControl();
	public todayDate = getCurrentDateTime();
	public ReqStatusEnum = ReqStatus;
	private formService;

	public isDepartmentReset: boolean = false;
	public isStationReset: boolean = false;
	public isDoctorReset: boolean = false;

	staffType: StaffTypeEnum;
	@Input() isEdit: boolean;

	private RE_OPERATION = "Re-Operation";
	private MINOR = "Minor";
	private GA = "GA";
	public currentRoute: string;
  public formattedProcedureCode: IChipSet[] = [];
  preferredDate: string | null = null;
  preferredTime: string | null = null;
  public orRequestDiagnosisData: any = [];
	constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
    private ipdWrapperService: IpdWrapperService,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private matDialog: MatDialog,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private hospitalWrapperService: HospitalWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private router: Router,
		private ipdRequestStateService: IPDRequestStateService,
		private patientCertificateAndFormWrapperService: PatientCertificateAndFormsWrapperService
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.currentRoute = this.router.routerState.snapshot.url;
		if (this.currentRoute.includes("doctor-opd") || this.currentRoute.includes("nurse-opd")) {
			this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
					this.initiatePage();
				}
			});
		} else if (this.currentRoute.includes("ipd-nurse") || this.currentRoute.includes("ipd-doctor")) {
			this.ipdRequestStateService._currentIPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
					this.initiatePage();
				}
			});
		}
	}

	private initiatePage() {
		this.hospitalID = this.currentPatientVisit.institutionId;
		this.certificateFormsLink = `/doctor-opd/patient-data/${this.currentPatientVisit.patientIdUlid}/certificate-forms`;
		this.setInitialValue();
		this.separateApproxDuration();
		this.orRequestSingleForm.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			if (res.preferred_date && res.id && res.request_status !== ReqStatus.Pending) {
				this.todayDate = res.preferred_date;
			}
		});

		this.orRequestSingleForm.controls.approx_duration.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			this.separateApproxDuration();
		});
		this.DiagnosisData();
	}

	setInitialValue() {
		this.getEnumData();
		this.orRequestSingleForm.controls.visit_id.setValue(this.currentPatientVisit.visitId.toString());
		this.orRequestSingleForm.controls.visit_no.setValue(this.currentPatientVisit.visitId.toString());
		this.orRequestSingleForm.controls.visit_uuid.setValue(this.currentPatientVisit.visitIdUlid.toString());
		this.orRequestSingleForm.controls.hospital_name.setValue(this.currentPatientVisit.institutionName.toString());
		this.orRequestSingleForm.controls.patient_type.setValue(this.currentPatientVisit?.visitOriginValue);
		this.orRequestSingleForm.controls.payment_type.setValue(this.currentPatientVisit?.visitOriginValue);
		this.orRequestSingleForm.controls.patient_name.setValue(this.currentPatientVisit?.patientFullName);
		this.orRequestSingleForm.controls.patient_id.setValue(this.currentPatientVisit?.patientId);
		this.orRequestSingleForm.controls.patient_uuid.setValue(this.currentPatientVisit?.patientIdUlid);

		if (this.currentPatientVisit?.institutionId) {
			this.orRequestSingleForm.controls.hospital_uuid.setValue(this.currentPatientVisit?.institutionId);
			this.orRequestSingleForm.controls.hospital_name.setValue(this.currentPatientVisit?.institutionName);
		}

		if (this.currentPatientVisit?.deptIdUlid) {
			this.orRequestSingleForm.controls.department_uuid.setValue(this.currentPatientVisit?.deptIdUlid);
			this.orRequestSingleForm.controls.department_name.setValue(this.currentPatientVisit?.deptName);
		}

		if (this.currentPatientVisit?.nurseStationId) {
			this.orRequestSingleForm.controls.nurse_station_id.setValue(this.currentPatientVisit?.nurseStationId);
			this.orRequestSingleForm.controls.nurse_station_name.setValue(this.currentPatientVisit?.nurseStationValue);
		}

		if (this.currentPatientVisit?.doctor?.idUlid) {
			this.orRequestSingleForm.controls.surgeon_uuid.setValue(this.currentPatientVisit?.doctor?.idUlid);
			this.orRequestSingleForm.controls.surgeon_name.setValue(this.currentPatientVisit?.doctorName);
		}

		if (this.ipdRequestStateService.currentIPDAdmission) {
			this.orRequestSingleForm.controls.admission_number.setValue(this.ipdRequestStateService.currentIPDAdmission?.an);
			this.orRequestSingleForm.controls.admission_id.setValue(this.ipdRequestStateService.currentIPDAdmission?.id);
		}

		this.setFormAsUntouched();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.getCompanyDetails();
			this.getFacilityStationTypeEnum();
			this.getPrimaryDoctorDetails();
		}, TABLE_LOAD_DELAY);
	}

	public DiagnosisData() {
    const admissionNumber = this.ipdRequestStateService.currentIPDAdmission?.an;

		if (admissionNumber) {
			this.ipdWrapperService.getDiagnosis({ admission_number: admissionNumber }).pipe(this.pickUntil()).subscribe({
        next: data => {
          if (data.length > 0) {
            this.orRequestDiagnosisData = this.formatIpdDiagnosisDataByType(data);
			this.diagnosisDataUpdated.emit(this.orRequestDiagnosisData);
            data.forEach((ele: any) => {
              if (ele.diagnosis_type_name === this.diagnosisEnum.PRINCIPAL_DIAGNOSIS) {
                this.orRequestSingleForm.controls.principal_diagnosis.controls.medical_code_parent.setValue(
                  Number(ele.medical_parent_code_id)
                );
                let arrayEmptyDiag: any = [];
                arrayEmptyDiag.push(ele.medical_code_id);
                this.orRequestSingleForm.controls.principal_diagnosis.controls.medical_code_child.setValue(
                  arrayEmptyDiag
                );
              } else if (ele.diagnosis_type_name === this.diagnosisEnum.PRE_ADMISSION_DIAGNOSIS_V2) {
                this.orRequestSingleForm.controls.pre_admission_diagnosis.controls.medical_code_parent.setValue(
                  Number(ele.medical_parent_code_id)
                );
                let arrayEmptyPre: any = [];
                arrayEmptyPre.push(ele.medical_code_id);
                this.orRequestSingleForm.controls.pre_admission_diagnosis.controls.medical_code_child.setValue(
                  arrayEmptyPre
                );
              } else if (ele.diagnosis_type_name === this.diagnosisEnum.OTHER_DIAGNOSIS_V2) {
                this.orRequestSingleForm.controls.other_diagnosis.controls.medical_code_parent.setValue(
                  Number(ele.medical_parent_code_id)
                );
                let arrayEmptyOther: any = [];
                arrayEmptyOther.push(ele.medical_code_id);
                this.orRequestSingleForm.controls.other_diagnosis.controls.medical_code_child.setValue(arrayEmptyOther);
              }
            });
          }
        },
        error: err => console.log(err)
      });

      return;
		}

		this.opdWrapperService.getDiagnosis(this.currentPatientVisit.visitIdUlid).pipe(this.pickUntil()).subscribe({
			next: data => {
				if (data.length > 0) {
          this.orRequestDiagnosisData = this.formatDiagnosisDataByType(data);
		  this.diagnosisDataUpdated.emit(this.orRequestDiagnosisData);
					data.forEach((ele: any) => {
						if (ele.diagnosis_type.name === this.diagnosisEnum.PRINCIPAL_DIAGNOSIS) {
							this.orRequestSingleForm.controls.principal_diagnosis.controls.medical_code_parent.setValue(
								ele.medical_code_child.master_code_id
							);
							let arrayEmptyDiag: any = [];
							arrayEmptyDiag.push(ele.medical_code_child.id);
							this.orRequestSingleForm.controls.principal_diagnosis.controls.medical_code_child.setValue(
								arrayEmptyDiag
							);
						} else if (ele.diagnosis_type.name === "Pre Admission Comorbidity(s)") {
							this.orRequestSingleForm.controls.pre_admission_diagnosis.controls.medical_code_parent.setValue(
								ele.medical_code_child.master_code_id
							);
							let arrayEmptyPre: any = [];
							arrayEmptyPre.push(ele.medical_code_child.id);
							this.orRequestSingleForm.controls.pre_admission_diagnosis.controls.medical_code_child.setValue(
								arrayEmptyPre
							);
						} else if (ele.diagnosis_type.name === "Other Diagnosis ") {
							this.orRequestSingleForm.controls.other_diagnosis.controls.medical_code_parent.setValue(
								ele.medical_code_child.master_code_id
							);
							let arrayEmptyother: any = [];
							arrayEmptyother.push(ele.medical_code_child.id);
							this.orRequestSingleForm.controls.other_diagnosis.controls.medical_code_child.setValue(arrayEmptyother);
						}
					});
				}
			},
			error: err => {
				console.log(err, "error");
			}
		});
	}

	private setFormAsUntouched() {
		this.formService.setInitialFormValue(this.orRequestSingleForm.getRawValue());
		this.orRequestSingleForm.markAsPristine();
		this.orRequestSingleForm.markAsUntouched();
	}

	public hospitalsDropdownApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [this.currentPatientVisit.institutionId.toString()];
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	public useDepartmentApi = (pageConfig: ICommonFilters, search: string) => {
		if (!this.orRequestSingleForm.controls.hospital_uuid.value) return EMPTY;
		pageConfig.q.selectedIdOnTop = [this.currentPatientVisit.deptIdUlid.toString()];
		pageConfig.q.filters = { parentMsoIdUlid: this.orRequestSingleForm.controls.hospital_uuid.value, status: true };
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public nurseStationApi = (pageConfig: ICommonFilters, search: string) => {
		if (!this.orRequestSingleForm.controls.department_uuid.value) return EMPTY;
		pageConfig.q.filters = {
			departmentIdUlids: [this.orRequestSingleForm.controls.department_uuid.value],
			facilityResourceType: this.facilityResourceType,
			//stationType: this.stationType,
			status: true
		};
		pageConfig.q.selectedIdOnTop = [this.currentPatientVisit.nurseStationId.toString()];
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public surgeonListApi = (pageConfig: ICommonFilters, search: string) => {
		if (!this.orRequestSingleForm.controls.department_uuid.value) return EMPTY;
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.orRequestSingleForm.controls.department_uuid.value, status: true };
		pageConfig.q.selectedIdOnTop = [this.currentPatientVisit.doctor?.idUlid?.toString()];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig);
	};

	public coSurgeonSelectedChanges(selectedCoSurgeons: any) {
		this.selectedCoSurgeonData = selectedCoSurgeons.map((surgeon: any) => {
			return {
				co_surgeon_name: surgeon.value,
				co_surgeon_organization_id: surgeon.id,
				co_surgeon_uuid: surgeon.id // Org Id missing here
			};
		});

		this.orRequestSingleForm.controls.co_surgeon_list.setValue(this.selectedCoSurgeonData);
	}

	public anesthetistSelectedChanges(selectedAnesthetists: any) {
		this.selectedAnesthetistData = selectedAnesthetists.map((anesthetist: any) => {
			return {
				anesthetist_name: anesthetist.value,
				anesthetist_organization_uuid: anesthetist.id,
				anesthetist_uuid: anesthetist.id // Org Id missing here
			};
		});
		this.orRequestSingleForm.controls.anesthetist_list.setValue(this.selectedAnesthetistData);
	}

	public getEnumData() {
		this.isEnumLoading = true;
		const orRequestType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.OR_REQUEST_TYPE };
		const orPriorityType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.OR_PRIORITY_TYPE };
		const statusForPriority: Map<string, string> = new Map(
			Object.entries({
				Elective: "success",
				Urgent: "danger",
				Emergency: "error"
			})
		);
		forkJoin([
			this.sharedWrapperService.getEnumType(orRequestType),
			this.sharedWrapperService.getEnumType(orPriorityType)
		]).subscribe({
			next: ([orRequestType, orPriorityType]) => {
				this.priorityData = orPriorityType.map(({ value, id }) => {
					const label = value.toString();
					return { label: label, value: id, status: statusForPriority.get(label) };
				});
				this.requestTypeData = orRequestType.map(({ value, id }) => ({ label: value.toString(), value: id }));
				this.orRequestSingleForm.controls.or_request_type.setValue(this.requestTypeData[0].value ?? "");
				this.selectedORRequestType = this.requestTypeData[0].label ?? "";
				this.orRequestSingleForm.controls.priority_status.setValue(this.priorityData[0].value ?? "");

				this.setFormAsUntouched();
			},
			complete: () => (this.isEnumLoading = false)
		});
	}

	public setDepartmentInitialValue(data: any) {
		this.orRequestSingleForm.controls.department_name.setValue(data.value);
		this.setFormAsUntouched();
	}

	public setHospitalInitialValue(data: any) {
		this.orRequestSingleForm.controls.hospital_name.setValue(data.value);
		this.setFormAsUntouched();
	}

	public hospitalSelectedChanges(data: any) {
		this.orRequestSingleForm.controls.hospital_name.setValue(data.value);
		this.hospitalID = data.id;
		this.orRequestSingleForm.controls.department_uuid.reset();
		this.orRequestSingleForm.controls.department_name.reset();
		this.orRequestSingleForm.controls.nurse_station_name.reset();
		this.orRequestSingleForm.controls.nurse_station_id.reset();

		this.isDepartmentReset = !this.isDepartmentReset;
		this.isStationReset = !this.isStationReset;
		this.isDoctorReset = !this.isDoctorReset;
	}

	public departmentSelectedChanges(data: any) {
		this.departmentID = data.id;
		this.orRequestSingleForm.controls.department_name.setValue(data.value);
		this.orRequestSingleForm.controls.surgeon_uuid.reset();
		this.orRequestSingleForm.controls.surgeon_name.reset();
		this.orRequestSingleForm.controls.nurse_station_name.reset();
		this.orRequestSingleForm.controls.nurse_station_id.reset();
		this.orRequestSingleForm.controls.co_surgeons.reset();
		this.orRequestSingleForm.controls.anesthetists.reset();

		this.isStationReset = !this.isStationReset;
		this.isDoctorReset = !this.isDoctorReset;
	}

	public setNurseStationInitialValue(data: any) {
		this.orRequestSingleForm.controls.nurse_station_name.setValue(data.value);
		this.setFormAsUntouched();
	}

	public nurseStationSelectedChanges(data: any) {
		this.orRequestSingleForm.controls.nurse_station_name.setValue(data.value);
		this.setFormAsUntouched();
	}

	public setSurgeonInitialValue(data: any) {
		this.orRequestSingleForm.controls.surgeon_name.setValue(data.value);
		this.setFormAsUntouched();
	}

	public surgeonSelectedChanges(data: any) {
		this.orRequestSingleForm.controls.surgeon_name.setValue(data.value);
	}

	private getCompanyDetails() {
		this.isOrganizationLoading = true;
		this.companyWrapperService.getFirstCompanyDetails().subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
			},
			complete: () => (this.isOrganizationLoading = false)
		});
	}

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe()
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	public onViewRoom() {
		const roomViewDialog = this.matDialog.open(RoomViewDialogComponent, {
			autoFocus: false,
			width: MAX_MODAL_WIDTH,
			data: {
				orRequestData: this.orRequestSingleForm.value,
				selectedRoomObj: this.selectedRoomObj,
        preferredDate:this.preferredDate,
        preferredTime:this.preferredTime
			}
		});

		roomViewDialog
			.afterOpened()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => roomViewDialog.componentInstance.setNewEvent());

		roomViewDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((res: any) => {
				if (!res) return;
        this.preferredDate=res.preferred_date
        this.preferredTime=res.preferred_time
				this.orRequestSingleForm.patchValue({
					building_uuid: res.building,
					building_name: res.building_name,
					hospital_uuid: res.hospital,
					hospital_name: res.hospital_name,
					preferred_date: res.preferred_date,
					preferred_time: res.preferred_time,
					approx_duration: res.approx_time,
					room_ids: [res.room_id],
					selected_rooms: res.selected_rooms,
					room_id_list: [
						{
							room_info: {
								room_name: res.selectedRoomObj.name,
								room_id: res.selectedRoomObj.id
							}
						}
					]
				});
				this.selectedRoomObj = res.selectedRoomObj;
			});
	}

	public categoryListApi = (pageConfig: ICommonORFiltersV2) => {
		return this.opdWrapperService.getSurgeryCategories(pageConfig);
	};

	public subCategoryListApi = (pageConfig: ICommonORFiltersV2) => {
		return this.opdWrapperService.getSurgerySubCategories(pageConfig);
	};

	public surgeryNameListApi = (pageConfig: ICommonORFiltersV2) => {
		return this.opdWrapperService.getSurgeryNames(pageConfig);
	};

	public surgeryNameFilter: ICommonORFiltersV2 | any = {
		sort_on: "id",
		search_in: "name",
		search_text: ""
	};

	public AnesTypeListApi = (pageConfig: ICommonORFiltersV2) => {
		delete pageConfig.selected_id;
		return this.opdWrapperService.getAnesType(pageConfig);
	};

	public AnesTypeFilter: ICommonORFiltersV2 | any = {
		page_no: 1,
		page_size: 30,
		sort_as: "asc",
		search_in: "anes_name",
		search_text: ""
	};

	public getPrimaryDoctorDetails() {
		let check = this.currentPatientVisit;
		let anesDefaultData: any;
		let categoryDefaultData: any;
		let subCategoryDefaultData: any;
		this.departmentSelectedChanges({ id: check.deptIdUlid, value: check.deptName });
		this.nurseStation.loadDataFromServer();

		this.opdWrapperService.getAnesType(this.AnesTypeFilter).subscribe({
			next: (response: any) => {
				anesDefaultData = response.content.filter((item: any) => item.value.startsWith(this.GA));
				const anesIds: number[] = [];
				anesDefaultData.map((item: any) => {
					anesIds.push(item.id);
				});
				let anes_type_list: any[] = [];
				anesDefaultData.map((item: any) => {
					anes_type_list.push({ anes_type: { anes_type: item.id, anes_name: item.value } });
				});
			//	this.orRequestSingleForm.controls.anes_type_list.setValue(anes_type_list);
			//	this.orRequestSingleForm.controls.anes_type.setValue(anesIds);

				this.setFormAsUntouched();
			},
			error: (error: any) => {
				console.error("Error:", error);
			}
		});

		// this.opdWrapperService
		// 	.getSurgeryCategories(this.categoryFilter)
		// 	.pipe(
		// 		switchMap((response: any) => {
		// 			const categoryDefaultData = response.content.find((item: any) => item.value === this.RE_OPERATION);
		// 			// this.orRequestSingleForm.controls.surgery_category.setValue(categoryDefaultData.id);
		// 			// this.subCategoryFilter.parent_id = categoryDefaultData.id;

		// 			return this.opdWrapperService.getSurgerySubCategories(this.subCategoryFilter);
		// 		})
		// 	)
		// 	.subscribe({
		// 		next: (response: any) => {
		// 			const subCategoryDefaultData = response.content.find((item: any) => item.value === this.MINOR);
		// 			this.orRequestSingleForm.controls.surgery_subcategory.setValue(subCategoryDefaultData.id);
		// 		},
		// 		error: (error: any) => {
		// 			console.error("Error:", error);
		// 		}
		// 	});
	}

	anesTypeSelectedChanges(selectedAnesTypes: any) {
		this.selectedAnesTypeData = selectedAnesTypes.map((anes: any) => {
			return { anes_type: { anes_type: anes.id, anes_name: anes.value } };
		});
		this.orRequestSingleForm.controls.anes_type_list.setValue(this.selectedAnesTypeData);
	}

	onRadioValueChanged(value: any) {
		this.selectedORRequestType = this.requestTypeData.find(type => type.value === value)?.label;
	}

	onCategoryChanged(selectedData: any) {
		if (!selectedData?.value) return;
		let selectedCategoryData: any = {
			id: selectedData.value.data.id,
			category_item_id: selectedData.value.data.category_item_id,
			category_name: selectedData.value.data.category_name
		};
		if (selectedData.type == "parent") {
			this.orRequestSingleForm.controls.surgery_category_obj.setValue(selectedCategoryData);
		}

		if (selectedData.type == "child") {
			this.orRequestSingleForm.controls.surgery_subCategory_obj.setValue(selectedCategoryData);
		}
	}

	public onAddOrRequest() {
		if (this.orRequestSingleForm.invalid) {
			this.orRequestSingleForm.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}

		this.orRequestSingleForm.patchValue({
			visit_id: this.currentPatientVisit.visitId.toString(),
			visit_no: this.currentPatientVisit.visitId.toString(),
			visit_uuid: this.currentPatientVisit.visitIdUlid.toString(),
			patient_type: this.currentPatientVisit?.visitOriginValue,
			patient_name: this.currentPatientVisit?.patientFullName,
			patient_id: this.currentPatientVisit?.patientId,
			patient_uuid: this.currentPatientVisit?.patientIdUlid
		});

		this.addFormClicked.emit();
	}

	public onMinuteChanged(minuteValue: any) {
		minuteValue = minuteValue < 10 ? "0" + minuteValue : minuteValue.toString();
		this.orRequestSingleForm.controls.approx_duration.setValue(
			`${this.hourControl.value ?? "00"}:${minuteValue ?? "00"}`
		);
		this.orRequestSingleForm.controls.durationMin.setValue(minuteValue);
	}

	public onHourChanged(hourValue: any) {
		hourValue = hourValue < 10 ? "0" + hourValue : hourValue.toString();
		this.orRequestSingleForm.controls.approx_duration.setValue(
			`${hourValue ?? "00"}:${this.minuteControl.value ?? "00"}`
		);
		this.orRequestSingleForm.controls.durationHour.setValue(hourValue);
	}

	private separateApproxDuration() {
		const [hourValue, minValue] = this.orRequestSingleForm.controls.approx_duration.value
			? this.orRequestSingleForm.controls.approx_duration.value?.split(":").map(Number)
			: [0, 0];
		this.hourControl.setValue(hourValue);
		this.minuteControl.setValue(minValue);
	}
  public onUpdateOrRequest() {
	if(this.preferredDate && this.preferredTime ){
    this.orRequestSingleForm.patchValue({
      is_disabled: !this.orRequestSingleForm.controls.is_disabled.value,
      preferred_date: this.preferredDate,
      preferred_time: this.preferredTime
    });
}
    setTimeout(() => {
      let requestId: any = this.orRequestSingleForm.controls.id.value;
      this.orRequestSingleForm.markAllAsTouched();

      if (this.orRequestSingleForm.valid) {
        this.onUpdateORRequest.emit(requestId);
      } else {
        this.utilityService.scrollToError();
      }
    },);
  }


	public hasChanges() {
		return this.isViewOnly ? false : this.formService.justCompareValues(this.orRequestSingleForm.getRawValue());
	}

	public principalDoctorParentFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public principalDoctorChildFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public principaDiagnosisParentApi = (filter: ICommonFiltersV2) => {
		return this.sharedWrapperService.getAuoCompleteMedicalCodeParent(filter);
	};

	public principalDiagnosisChildApi = (filter: ICommonFiltersV2) => {
		filter.search_in = "code_id,english_name,regional_name";
		return this.sharedWrapperService.getAuoCompleteMedicalCodeChildList(filter);
	};

	public principalDiagnosisSelectionChanged(event: any) {
    this.formattedProcedureCode = this.formatKeywordData(event.data.child ?? []);
	}

	public formatKeywordData(data: MedicalCodeChildViewModal[]) {
		return data.map(row => ({ id: row.id, value: `${row.code_id} - ${row.english_name}` })) ?? [];
	}

	public printCertificationForms = (filters: { id: number; language: number; languageName: "TH" | "EN" }) => {
		const payload = {
			thlang: filters.languageName === "TH",
			id: this.currentPatientVisit!.visitId!
		};
		return this.patientCertificateAndFormWrapperService.certificateFromPrintV2(payload);
	};
	public openPrintModal() {
		const dialogRef = this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printCertificationForms,
				filters: {}
			}
		});
	}

  private formatIpdDiagnosisDataByItem(row: any) {
		return {
			id: row?.medical_code_id,
			value: `${row?.medical_parent_code_name}: ${row?.medical_child_code_id} - ${row?.medical_code_name}`
		};
	}

  private formatIpdDiagnosisDataByType(data: any) {
		let formattedDiagnosisDataByType: any = {};

		data.forEach((item: any) => {
			let keyValue = item?.diagnosis_type_name as string;

			keyValue = keyValue.toLowerCase().trim().replace("(", "").replace(")", "").split(" ").join("_");

			formattedDiagnosisDataByType[keyValue] = formattedDiagnosisDataByType[keyValue] ?? [];

			if (item.diagnosis_type_name === this.diagnosisEnum.PRINCIPAL_DIAGNOSIS) {
				formattedDiagnosisDataByType[keyValue].push(this.formatIpdDiagnosisDataByItem(item));
			}

			if (item.diagnosis_type_name === this.diagnosisEnum.PRE_ADMISSION_DIAGNOSIS_V2) {
				formattedDiagnosisDataByType[keyValue].push(this.formatIpdDiagnosisDataByItem(item));
			}

			if (item.diagnosis_type_name === this.diagnosisEnum.OTHER_DIAGNOSIS_V2) {
				formattedDiagnosisDataByType[keyValue].push(this.formatIpdDiagnosisDataByItem(item));
			}
		});

		return formattedDiagnosisDataByType;
	}

  public formatDiagnosisData(data:any) {
		return data.map((row: any) => {
       return (({ id: row?.medical_code_child?.id, value: `${row?.medical_code_child?.master_code_name}: ${row?.medical_code_child?.code_id} - ${row?.medical_code_child?.english_name}` })) ?? [];
    });
	}

  public formatDiagnosisDatabyItem(row:any) {	
    return ({ 
              "id": row?.medical_code_child?.id, 
              "value": `${row?.medical_code_child?.master_code_name}: ${row?.medical_code_child?.code_id} - ${row?.medical_code_child?.english_name}` 
            }
           );          
  }

  public formatDiagnosisDataByType(data:any):void {
    let formatedDignosisDataByType:any = {};
    data.forEach((item: any) => {     
      let keyValue= item?.diagnosis_type?.name as string;
      keyValue = keyValue.toLowerCase().trim().replace('(', '').replace(')', '').split(' ').join('_');
      formatedDignosisDataByType[keyValue] = (formatedDignosisDataByType[keyValue]) ?? [];
      if(item.diagnosis_type.name === this.diagnosisEnum.PRINCIPAL_DIAGNOSIS) {       
        formatedDignosisDataByType[keyValue].push(this.formatDiagnosisDatabyItem(item));       
      }
      if(item.diagnosis_type.name === this.diagnosisEnum.PRE_ADMISSION_DIAGNOSIS_V2) {       
        formatedDignosisDataByType[keyValue].push(this.formatDiagnosisDatabyItem(item));        
      }
      if(item.diagnosis_type.name === this.diagnosisEnum.OTHER_DIAGNOSIS_V2) {    
        formatedDignosisDataByType[keyValue].push(this.formatDiagnosisDatabyItem(item));
      }      
    });   
    return formatedDignosisDataByType;
  } 
}

export enum ReqStatus {
	Scheduled = "scheduled",
	Pending = "pending",
	Canceled = "cancelled"
}
