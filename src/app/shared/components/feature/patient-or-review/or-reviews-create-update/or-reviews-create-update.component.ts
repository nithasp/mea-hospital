import { forkJoin, switchMap } from "rxjs";

import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { ORRequestForm, ORRequestFormModel } from "@shared/models/forms/or-request.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2, ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ORAnesthetist, ORCoSurgeon } from "@shared/models/interfaces/http/IORRequest";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { getCurrentDateTime, parseDate } from "@shared/functions";
import { ReqStatus } from "../or-reviews-list/or-reviews-list.component";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { CommonModule } from "@angular/common";
import { GroupCheckboxComponent } from "@ui/controls/group-checkbox/group-checkbox.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { RouterModule } from "@angular/router";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { DiagnosisDoctorNoteComponent } from "../diagnosis-doctor-note/diagnosis-doctor-note.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IChipSet } from "@ui/chips/chips.interfaces";

@Component({
	selector: "app-or-reviews-create-update",
	templateUrl: "./or-reviews-create-update.component.html",
	styleUrls: ["./or-reviews-create-update.component.scss"],
  standalone: true,
	providers: [
    { provide: TRANSLOCO_SCOPE, useValue: "opd" },
    OpdHttpService,
    OpdWrapperService,
    CompanyHttpService,
    CompanyWrapperService,
    HospitalHttpService,
    HospitalWrapperService
  ],
  imports: [
    CommonModule,
    TranslocoModule,
    RouterModule,
    SelectComponent,
    GroupCheckboxComponent,
    InputRadioComponent,
    InputDateComponent,
    InputTimeComponent,
    InputTextComponent,
    ButtonComponent,
    IconComponent,
    FileUploadV2Component,
    InputTextareaComponent,
    TextInfoComponent,
    DiagnosisDoctorNoteComponent
  ]
})
export class OrReviewsCreateUpdateComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() orRequestFormtoReviews: FormGroup<ORRequestForm>;
  @Input() orReviewData: ORReviewsViewModel;
	
  @ViewChild("hospital") hospital: SelectComponent;
  @ViewChild("department") department: SelectComponent;
  @ViewChild("nurseStation") nurseStation: SelectComponent;
	@ViewChild("surgeonSelect") surgeonSelect: SelectComponent;
	@ViewChild("coSurgeonSelect") coSurgeonSelect: SelectComponent;
	@ViewChild("categorySelect") categorySelect: SelectComponent;
	@ViewChild("anesthetists") anesthetists: SelectComponent;
	@ViewChild("surgeryName") surgeryName: SelectComponent;
	@ViewChild("anesType") anesType: SelectComponent;

	public isEnumLoading: boolean = false;
	public requestTypeData: IRadio[] = [];
	public priorityData: IRadio[] = [];
	public selectedORRequestType: string | undefined = "";
	public facilityResourceType: number;
	public stationType: number;
	public isOrganizationLoading: boolean;
	public organizationId: string;
	public subCategory_parent_id: number;
	public isEnumDataLoading: boolean;
  public certificateFormsLink: string;

	public selectedCoSurgeonData: ORCoSurgeon[];
	public selectedAnesthetistData: ORAnesthetist[];
	public selectedAnesTypeData: any[];
  public consentFormTypeData = [
		{
			value: 0,
			label$: this.translocoService.selectTranslate("attach_consent_form", {}, "opd"),
			checked: true
		},
		{
			value: 1,
			label$: this.translocoService.selectTranslate("select_form", {}, "opd"),
			checked: false
		}
	];
	diagnosisEnum = DiagnosisTypeEnum;

	constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private matDialog: MatDialog,
		private sharedWrapperService: SharedWrapperService,
    private hospitalWrapperService: HospitalWrapperService
	) {
		super();
	}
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
	public AnesTypeFilter: ICommonORFiltersV2 | any = {
    page_no: 1,
    page_size: 30,
		sort_as: "asc",
		search_in: "anes_name",
		search_text: ""
	};
  public hospitalID: string;
	public departmentID: string;
	public hourControl: FormControl<number> = new FormControl();
	public minuteControl: FormControl<number> = new FormControl();
  public todayDate = getCurrentDateTime();
  public orRequestDiagnosisData: any = [];

	public appointmentTypeData = [
		{
			value: 0,
			label$: this.translocoService.selectTranslate("new_visit", {}, "opd"),
			checked: true
		},
		{
			value: 1,
			label$: this.translocoService.selectTranslate("new_admission", {}, "opd"),
			checked: false
		}
	];

	ngOnInit(): void {
		this.setInitialValue();
		this.separateApproxDuration();
    this.orRequestFormtoReviews.valueChanges.pipe(this.pickUntil()).subscribe(res => {
      if(res.preferred_date && res.id && res.request_status !== ReqStatus.Pending){
        this.todayDate = res.preferred_date;
      }
    });
    this.orRequestFormtoReviews.controls.approx_duration.valueChanges.pipe(this.pickUntil()).subscribe(res => {
      this.separateApproxDuration();
    });
    this.DiagnosisData();

    this.certificateFormsLink = `/doctor-opd/patient-list/${this.orReviewData.patient_uuid}/certificate-forms`;
	}

	setInitialValue() {
		this.getEnumData();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.getCompanyDetails();
			this.getFacilityStationTypeEnum();
      this.patchFormData();
		}, TABLE_LOAD_DELAY);
	}

  public patchFormData() {
    const mappedData: any = ORRequestFormModel.mapFromViewModel(this.orReviewData as any);
    if(mappedData.consent_form == 'Y'){
      mappedData.consent_form = this.consentFormTypeData[0].value.toString();
    }
    mappedData.or_request_type = mappedData.or_request_type?.id;
    this.orRequestFormtoReviews.patchValue({
      ...mappedData,
      anes_type: mappedData.anes_type_list && mappedData.anes_type_list.length ? 
        mappedData.anes_type_list.map((anes: any) => anes.anes_type.id) : null,
      anesthetists: mappedData.anesthetists && mappedData.anesthetists.length ? 
        mappedData.anesthetists.map((anesthetist: any) => anesthetist.anesthetist_uuid) : null,
      co_surgeons: mappedData.co_surgeons && mappedData.co_surgeons.length ? 
        mappedData.co_surgeons.map((coSurgeon: any) => coSurgeon.co_surgeon_uuid) : null,
      principal_diagnosis: mappedData.principal_diagnosis,
      pre_admission_diagnosis: mappedData.pre_admission_diagnosis,
      other_diagnosis: mappedData.other_diagnosis,
      request_status: mappedData.request_status
    });

    this.hospitalID = mappedData.hospital_uuid;
    this.departmentID = mappedData.department_uuid;
    this.hospital.loadDataFromServer();
    this.department.loadDataFromServer();
    this.nurseStation.loadDataFromServer();
		this.surgeonSelect.loadDataFromServer();
		this.coSurgeonSelect.loadDataFromServer();
		this.anesthetists.loadDataFromServer();
		this.anesType.loadDataFromServer();
  }


	public DiagnosisData(){
		this.opdWrapperService.getDiagnosis(this.orReviewData.visit_uuid).subscribe({
			next: data => {
				if(data.length > 0){
          this.orRequestDiagnosisData = this.formatDiagnosisDataByType(data);
					data.forEach((ele:any) => {
						
					if(ele.diagnosis_type.name === this.diagnosisEnum.PRINCIPAL_DIAGNOSIS) {
						this.orRequestFormtoReviews.controls.principal_diagnosis.controls.medical_code_parent.setValue(ele.medical_code_child.master_code_id);
						let arrayEmptyDiag:any = []
						arrayEmptyDiag.push(ele.medical_code_child.id)
						this.orRequestFormtoReviews.controls.principal_diagnosis.controls.medical_code_child.setValue(arrayEmptyDiag)
					}
					else if(ele.diagnosis_type.name === this.diagnosisEnum.PRE_ADMISSION_DIAGNOSIS){
						this.orRequestFormtoReviews.controls.pre_admission_diagnosis.controls.medical_code_parent.setValue(ele.medical_code_child.master_code_id);
						let arrayEmptyPre:any = []
						arrayEmptyPre.push(ele.medical_code_child.id)
						this.orRequestFormtoReviews.controls.pre_admission_diagnosis.controls.medical_code_child.setValue(arrayEmptyPre)
					}
					else if(ele.diagnosis_type.name === this.diagnosisEnum.OTHER_DIAGNOSIS){
						this.orRequestFormtoReviews.controls.other_diagnosis.controls.medical_code_parent.setValue(ele.medical_code_child.master_code_id);
						let arrayEmptyother:any = []
						arrayEmptyother.push(ele.medical_code_child.id)
						this.orRequestFormtoReviews.controls.other_diagnosis.controls.medical_code_child.setValue(arrayEmptyother)
					}
					});
				}

			},
			error: err =>{
				console.log(err,'error');
			}
		});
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
				this.orRequestFormtoReviews.controls.or_request_type.setValue(this.requestTypeData[0].value ?? "");
				this.selectedORRequestType = this.requestTypeData[0].label ?? "";
			},
			complete: () => (this.isEnumLoading = false)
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

	onRadioValueChanged(value: any) {
		this.selectedORRequestType = this.requestTypeData.find(type => type.value === value)?.label;
	}

	separateApproxDuration() {
		const [hourValue, minValue] = this.orRequestFormtoReviews.controls.approx_duration.value
			? this.orRequestFormtoReviews.controls.approx_duration.value?.split(":").map(Number)
			: [0, 0];
		this.hourControl.setValue(hourValue);
		this.minuteControl.setValue(minValue);
	}

	public onMinuteChanged(minuteValue: any) {
		minuteValue = minuteValue < 10 ? "0" + minuteValue : minuteValue.toString();
		this.orRequestFormtoReviews.controls.approx_duration.setValue(
			`${this.hourControl.value ?? "00"}:${minuteValue ?? "00"}`
		);
		this.orRequestFormtoReviews.controls.durationMin.setValue(minuteValue);
	}

	public onHourChanged(hourValue: any) {
		hourValue = hourValue < 10 ? "0" + hourValue : hourValue.toString();
		this.orRequestFormtoReviews.controls.approx_duration.setValue(
			`${hourValue ?? "00"}:${this.minuteControl.value ?? "00"}`
		);
		this.orRequestFormtoReviews.controls.durationHour.setValue(hourValue);
	}

  public hospitalsDropdownApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [this.orRequestFormtoReviews.controls?.hospital_uuid?.value];
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	public useDepartmentApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.selectedIdOnTop = [this.orRequestFormtoReviews.controls?.department_uuid?.value];
    pageConfig.q.filters = { parentMsoIdUlid: this.hospitalID }
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public nurseStationApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
			departmentIdUlids: [this.departmentID],
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
    pageConfig.q.selectedIdOnTop = [this.orRequestFormtoReviews.controls?.nurse_station_id?.value];
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public categoryListApi = (pageConfig: ICommonORFiltersV2) => {
		return this.opdWrapperService.getSurgeryCategories(pageConfig);
	};

	public subCategoryListApi = (pageConfig: ICommonORFiltersV2) => {
		return this.opdWrapperService.getSurgerySubCategories(pageConfig);
	};

	public surgeonListApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.departmentID };
		pageConfig.q.selectedIdOnTop = [this.orRequestFormtoReviews.controls.surgeon_uuid?.value?.toString()];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig);
	};

	public AnesTypeListApi = (pageConfig: ICommonORFiltersV2) => {
    delete pageConfig.selected_id;
		return this.opdWrapperService.getAnesType(pageConfig);
	};

  public hospitalSelectedChanges(data: any) {		
		this.orRequestFormtoReviews.controls.hospital_name.setValue(data.value);
		this.hospitalID = data.id;
		this.orRequestFormtoReviews.controls.department_uuid.reset();
		this.orRequestFormtoReviews.controls.department_name.reset();
		this.orRequestFormtoReviews.controls.nurse_station_name.reset();
		this.orRequestFormtoReviews.controls.nurse_station_id.reset();
		this.department.loadDataFromServer();
		this.nurseStation.loadDataFromServer();
	}

	public setDepartmentInitialValue(data: any) {
		this.orRequestFormtoReviews.controls.department_name.setValue(data.value);
	}

	public departmentSelectedChanges(data: any) {
		this.departmentID = data.id;
		this.orRequestFormtoReviews.controls.department_name.setValue(data.value);
		this.orRequestFormtoReviews.controls.surgeon_uuid.reset();
		this.orRequestFormtoReviews.controls.surgeon_name.reset();
		this.orRequestFormtoReviews.controls.nurse_station_name.reset();
		this.orRequestFormtoReviews.controls.nurse_station_id.reset();
		this.orRequestFormtoReviews.controls.co_surgeons.reset();
		this.orRequestFormtoReviews.controls.anesthetists.reset();
		this.nurseStation.loadDataFromServer();
		this.surgeonSelect.loadDataFromServer();
		this.coSurgeonSelect.loadDataFromServer();
		this.anesthetists.loadDataFromServer();
		this.anesType.loadDataFromServer();
	}

	public setNurseStationInitialValue(data: any) {
		this.orRequestFormtoReviews.controls.nurse_station_name.setValue(data.value);
	}

	public nurseStationSelectedChanges(data: any) {
		this.orRequestFormtoReviews.controls.nurse_station_name.setValue(data.value);
	}

	public setSurgeonInitialValue(data: any) {
		this.orRequestFormtoReviews.controls.surgeon_name.setValue(data.value);
	}

	public surgeonSelectedChanges(data: any) {
		this.orRequestFormtoReviews.controls.surgeon_name.setValue(data.value);
	}

	public coSurgeonSelectedChanges(selectedCoSurgeons: any) {
		this.selectedCoSurgeonData = selectedCoSurgeons.map((surgeon: any) => {
			return {
				co_surgeon_name: surgeon.value,
				co_surgeon_organization_id: surgeon.id,
				co_surgeon_uuid: surgeon.id
			};
		});
		this.orRequestFormtoReviews.controls.co_surgeon_list.setValue(this.selectedCoSurgeonData);
	}

	public anesTypeSelectedChanges(selectedAnesTypes: any) {
    this.selectedAnesTypeData = selectedAnesTypes.map((anes: any) => {
			return { anes_type: anes.id };
		});
		this.orRequestFormtoReviews.controls.anes_type_list.setValue(this.selectedAnesTypeData);
	}

	public anesthetistSelectedChanges(selectedAnesthetists: any) {
    this.selectedAnesthetistData = selectedAnesthetists.map((anesthetist: any) => {
			return {
				anesthetist_name: anesthetist.value,
				anesthetist_organization_uuid: anesthetist.id,
				anesthetist_uuid: anesthetist.id
			};
		});
		this.orRequestFormtoReviews.controls.anesthetist_list.setValue(this.selectedAnesthetistData);
	}

  onCategoryChanged(selectedData: any) {
		if (!selectedData?.value) return;
		let selectedCategoryData: any = {
			id: selectedData.value.data.id,
			category_item_id: selectedData.value.data.category_item_id,
			category_name: selectedData.value.data.category_name
		};
		if (selectedData.type == "parent") {
			this.orRequestFormtoReviews.controls.surgery_category_obj.setValue(selectedCategoryData);
		}

		if (selectedData.type == "child") {
			this.orRequestFormtoReviews.controls.surgery_subCategory_obj.setValue(selectedCategoryData);
		}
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
