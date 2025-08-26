import { ChangeDetectorRef, Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { ORRequestStatusEnum, ORScheduleStatusEnum } from "@shared/enums/or-request.enum";
import { ORRequestForm, ORRequestFormModel } from "@shared/models/forms/or-request.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ORAnesthetist, ORCoSurgeon } from "@shared/models/interfaces/http/IORRequest";
import { IOrRoom } from "@shared/models/interfaces/http/IOrRoom";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { GroupCheckboxComponent } from "@ui/controls/group-checkbox/group-checkbox.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { finalize } from "rxjs";

@Component({
	selector: "app-request-information-view",
	templateUrl: "./request-information-view.component.html",
	styleUrls: ["./request-information-view.component.scss"]
})
export class RequestInformationViewComponent extends BaseComponent {

  @Input() orReviewsViewModel: ORReviewsViewModel;
	@Input() orRequestSingleForm: FormGroup<ORRequestForm>;
  @Input() orRequestDiagnosisData: any

  @ViewChild('surgeryCategory') surgeryCategory: GroupCheckboxComponent

	@Output() rescheduleClicked: EventEmitter<void> = new EventEmitter<void>();

  public isLoading:boolean = true;
  public organizationId: string;
  public isOrganizationLoading: boolean;
  public currentPatientVisit: VisitViewModel;
  public selectedCoSurgeonData: ORCoSurgeon[];
  public selectedAnesthetistData: ORAnesthetist[];
  public selectedAnesTypeData: any[];
  public hourControl: FormControl<number> = new FormControl();
	public minuteControl: FormControl<number> = new FormControl();
  public departmentID: string;
	public iconForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "priority-normal",
			Urgent: "priority-emergency",
			Emergency: "priority-emergency"
		})
	);

  public categoryFilter: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		module: "patient_order_or",
		type: "request"
	};

  public AnesTypeFilter: ICommonORFiltersV2 | any = {
		sort_as: "asc",
		search_in: "anes_name",
		search_text: ""
	};

	public subCategoryFilter: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

  public surgeryNameFilter: ICommonORFiltersV2 | any = {
		sort_on: "id",
		search_in: "name",
		search_text: ""
	};


	public orStatusColor: Map<string, string> = new Map(
		Object.entries({
			scheduled: "cyan",
			pending: "yellow",
			canceled: "error"
		})
	);

	public statusForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "cyan",
			Urgent: "yellow",
			Emergency: "error"
		})
	);

  public roomPageConfig: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "room_name"
	};

  public categoryListApi = (pageConfig: ICommonORFiltersV2) => {
		return this.opdWrapperService.getSurgeryCategories(pageConfig);
	};

	public subCategoryListApi = (pageConfig: ICommonORFiltersV2) => {
		return this.opdWrapperService.getSurgerySubCategories(pageConfig);
	};

  public getRoomsAPI = (pageConfig: ICommonORFiltersV2) => {
    delete pageConfig.selected_id
		return this.opdWrapperService.getORRoomList(pageConfig);
	};
  diagnosisEnum = DiagnosisTypeEnum;
  visitId: string;
isOrrequestDiagnosisLoading: boolean=false;

	constructor(
    private fb: FormBuilder, 	
    private opdWrapperService: OpdWrapperService,
    private companyWrapperService: CompanyWrapperService,
    private cdr: ChangeDetectorRef,
    private activateRoute: ActivatedRoute,
    ) {
      super()
    }

	ngOnInit(): void {
    this.currentPatientVisit = this.opdWrapperService.getCurrentVisit();
    this.activateRoute.queryParams.pipe(this.pickUntil()).subscribe(params => {
      this.visitId = params['visitId'];
    })
    this.departmentID = this.orReviewsViewModel.department_uuid
    this.getDiagnosis()
    this.getCompanyDetails();
    this.separateApproxDuration();
  } 

	public getApproxTime(data: ORReviewsViewModel): string {
		let approxTime = data?.approx_duration.split(":");
		let hr = approxTime[0] + "hr";
		let min = approxTime[1] + "min";
		return `${hr} ${min}`;
	}

  public surgeonSelectedChanges(data: any) {
		this.orRequestSingleForm.controls.surgeon_name.setValue(data.value);
	}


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

	public getCoSurgeon(data: ORReviewsViewModel): string {
		const coSurgeon = data?.co_surgeons.map(item => item.co_surgeon_name) ?? [];
		return coSurgeon.toString();
	}

  public surgeryNameListApi = (pageConfig: ICommonORFiltersV2) => {
    pageConfig.selected_id = "";
		return this.opdWrapperService.getSurgeryNames(pageConfig);
	};


	public getAnesthesiaType(data: ORReviewsViewModel): string {
		const anesthesiaType = data?.anes_type.map((item: any) => item.anes_type.anes_name) ?? [];
		return anesthesiaType.toString();
	}

  private getCompanyDetails() {
		this.isOrganizationLoading = true;
		this.companyWrapperService.getFirstCompanyDetails().pipe(this.pickFirstOrUntil()).subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
        this.isOrganizationLoading = false
        setTimeout(() => {
          this.surgeryCategory.setInit();
          this.cdr.detectChanges();
        }, TABLE_LOAD_DELAY);
			},
		});
	}

  public AnesTypeListApi = (pageConfig: ICommonORFiltersV2) => {
    delete pageConfig.selected_id
		return this.opdWrapperService.getAnesType(pageConfig);
	};


  public surgeonListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.departmentID };
		pageConfig.q.selectedIdOnTop = [this.currentPatientVisit?.doctor?.idUlid?.toString()];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig);
	};
  
	public getAnesthetists(data: ORReviewsViewModel): string {
		const anesthetists = data?.anesthetists.map(item => item.anesthetist_name) ?? [];
		return anesthetists.toString();
	}

	public getORRooms(data: ORReviewsViewModel): string {
		const orRooms = data?.room_ids.map(item => item.room_info.room_name) ?? [];
		return orRooms.toString();
	}

	public otherDiagnosis(data: ORReviewsViewModel): IChipSet[] {
		return (
			data?.other_diagnosis?.medical_code_child?.map((item: any) => {
				return {
					id: item.medical_code_child.id,
					value: `${item.medical_code_child.code_id} - ${item.medical_code_child.english_name}`
				};
			}) ?? []
		);
	}

	public preAdmissionDiagnosis(data: any): IChipSet[] {
		return (
			data?.pre_admission_diagnosis?.medical_code_child?.map((item: any) => {
				return {
					id: item.medical_code_child.id,
					value: `${item.medical_code_child.code_id} - ${item.medical_code_child.english_name}`
				};
			}) ?? []
		);
	}

  public principalDiagnosis(data: ORReviewsViewModel): IChipSet[] {
    if(data?.principal_diagnosis?.medical_code_child?.id){
      const chipData = {
        id: data?.principal_diagnosis.medical_code_child.id,
        value: `${data?.principal_diagnosis?.medical_code_child.code_id} - ${data?.principal_diagnosis?.medical_code_child.english_name}`
      };
      return [chipData]
    }else {
      return []
    }  
  }

  public principalDiagnosisParent(data: ORReviewsViewModel): IChipSet[]{
    if(data.principal_diagnosis.medical_code_parent?.id){
      const chipData = {
        id: data?.principal_diagnosis.medical_code_parent.id,
        value: `${data?.principal_diagnosis?.medical_code_parent.code_id} - ${data?.principal_diagnosis?.medical_code_parent.code_name}`
      };
      return [chipData]
    }else {
      return []
    }  
  }


  public otherMedicalCodeParent(data: ORReviewsViewModel): IChipSet[] {
    if(data?.other_diagnosis?.medical_code_parent?.id){
      const chipData = {
        id: data?.other_diagnosis?.medical_code_parent?.id,
        value: `${data?.other_diagnosis.medical_code_parent?.code_name} - ${data?.other_diagnosis?.medical_code_parent.code_name}`
      };
      return [chipData]
    }else {
      return []
    }
  }

  public preAdmissionMedicalCodeParent(data:ORReviewsViewModel) :IChipSet[] {
    if(data?.pre_admission_diagnosis?.medical_code_parent?.id){
      const chipData = {
        id: data?.pre_admission_diagnosis?.medical_code_parent.id,
        value: `${data?.pre_admission_diagnosis?.medical_code_parent.code_id} - ${data?.pre_admission_diagnosis?.medical_code_parent.code_name}`
      };
      return [chipData]
    }else {
      return []
    }
  }

	public get isRescheduleAllow() {
		return (
			this.orReviewsViewModel?.or_request_status != ORRequestStatusEnum.completed &&
			this.orReviewsViewModel?.schedule_status?.name !== ORScheduleStatusEnum.PENDING_CHECK_IN
		);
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

  public anesTypeSelectedChanges(selectedAnesTypes: any) {
		this.selectedAnesTypeData = selectedAnesTypes.map((anes: any) => {
			return { anes_type: anes.id };
		});
		this.orRequestSingleForm.controls.anes_type_list.setValue(this.selectedAnesTypeData);
	}

  public roomSelectionChanged(selectedData: Array<AutoCompleteOption<IOrRoom>> | AutoCompleteOption<IOrRoom>) {
		if (Array.isArray(selectedData)) {
      const selectedRooms = selectedData.map(row => (row.id));
			this.orRequestSingleForm.controls.room_ids.setValue(selectedRooms)
		}
	}

  public onMinuteChanged(minuteValue: any) {
		minuteValue = minuteValue < 10 ? "0" + minuteValue : minuteValue.toString();
		this.orRequestSingleForm.controls.approx_duration.setValue(
			`${this.hourControl.value ?? "00"}:${minuteValue ?? "00"}`
		);
		this.orRequestSingleForm.controls.durationMin.setValue(minuteValue);
	}

  separateApproxDuration() {
		const [hourValue, minValue] = this.orRequestSingleForm.controls.approx_duration.value
			? this.orRequestSingleForm.controls.approx_duration.value?.split(":").map(Number)
			: [0, 0];
		this.hourControl.setValue(hourValue);
		this.minuteControl.setValue(minValue);
	}

	public onHourChanged(hourValue: any) {
		hourValue = hourValue < 10 ? "0" + hourValue : hourValue.toString();
		this.orRequestSingleForm.controls.approx_duration.setValue(
			`${hourValue ?? "00"}:${this.minuteControl.value ?? "00"}`
		);
		this.orRequestSingleForm.controls.durationHour.setValue(hourValue);
	}
  public getDiagnosis() { 
    this.isOrrequestDiagnosisLoading = true;
  
    this.opdWrapperService.getDiagnosis(this.visitId).pipe(
      this.pickUntil(),
      finalize(() => {
        this.isOrrequestDiagnosisLoading = false;
      })
    ).subscribe({
      next: data => {  
        if (data.length > 0) {
          this.orRequestDiagnosisData = this.formatDiagnosisDataByType(data);
        }
      },
      error: err => {
        console.log(err, "error");
      }
    });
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

  public formatDiagnosisDatabyItem(row:any) {	
    return ({ 
              "id": row?.medical_code_child?.id, 
              "value": `${row?.medical_code_child?.master_code_name}: ${row?.medical_code_child?.code_id} - ${row?.medical_code_child?.english_name}` 
            }
           );          
          }
}
