import { ChangeDetectorRef, Component, Inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE } from '@shared/constants/utility';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { WardSetupBedForm, WardSetupBedFormModel } from '@shared/models/forms/ward-setup-bed.form';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { ICorpServiceItemFilter } from '@shared/models/interfaces/filters/ICorpServiceItemFilters';
import { IHospital } from '@shared/models/interfaces/http/IHospital';
import { IWardFilters } from '@shared/models/interfaces/http/IWardSetupWard';
import { WardSetupBedPayload } from '@shared/models/payload/ward-setup-bed.payload';
import { FormService } from '@shared/services/global-services/base/form.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { BuildingWrapperService } from '@shared/services/local-services/wrapper/building-wrapper.service';
import { CorpServiceItemWrapperService } from '@shared/services/local-services/wrapper/corp-service-item-wrapper.service';
import { FloorWrapperService } from '@shared/services/local-services/wrapper/floor-wrapper.service';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { WardSetupWrapperService } from '@shared/services/local-services/wrapper/ward-setup-wrapper.service';
import { SelectComponent } from '@ui/controls/select/select.component';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { isNumber } from 'lodash';
import { finalize, of } from 'rxjs';

@Component({
  selector: 'app-add-bed',
  templateUrl: './add-bed.component.html',
  styleUrls: ['./add-bed.component.scss']
})
export class AddBedComponent extends BaseComponent implements OnInit {
  @ViewChild("hospital") hospital: SelectComponent;
  @ViewChild("department") department: SelectComponent;
  @ViewChild("building") building: SelectComponent;
  @ViewChild("floor") floor: SelectComponent;
  @ViewChild("roomList") roomList: SelectComponent;

  sliderData:any;
  public bedForm: FormGroup<WardSetupBedForm>;
	public isLoading = false;
  wardOption: AutoCompleteOption<any>[]|any;
	buildingOption: AutoCompleteOption<any>[];
	floorOption: AutoCompleteOption<any>[];
	departmentOption: AutoCompleteOption<any>[];
	roomNoOption: AutoCompleteOption<any>[];
	roomTypeOption: AutoCompleteOption<any>[];

	resetBuildingFlag: boolean = false;
	resetFloorFlag: boolean = false;
	resetDepartmentFlag: boolean = false;

   hours:number = 24;

   public roomNoListFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		is_active: 1,
    //search_in: "room_no"
	};


  constructor(
    @Inject(MAT_DIALOG_DATA)
		public data: {
      isEditMode: boolean;
			id: number;
    },
    private fb: FormBuilder,
		private formService: FormService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<AddBedComponent>,
    private wardSetupService: WardSetupWrapperService,
    private hospitalWrapperService: HospitalWrapperService,
    private opdWrapperService: OpdWrapperService,
    private serviceItemWrapperService: CorpServiceItemWrapperService,
    private sharedWrapperService: SharedWrapperService,
    private utilityService: UtilityService,
	private buildingWrapperService: BuildingWrapperService,
	private floorWrapperService: FloorWrapperService,
  ){
    super()
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setDefaultPageV2(this.pageConfigWard);
    this.getEnum();
  }

  public roomListApi = (filters: ICommonFiltersV2 | any) => {
    filters = this.roomList?.pageConfigV2;
		return this.wardSetupService.getInPatientRoomForAutocomplete(filters);
	};

  public initializeForm() {
		this.bedForm = this.fb.group<WardSetupBedForm>(new WardSetupBedForm());

    if (this.data.isEditMode && this.data.id) {
			this.isLoading = true;
			this.wardSetupService
				.getBedsItemById(this.data.id)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						const mappedData = WardSetupBedFormModel.mapFromViewModel(response);            
						this.sliderData = parseInt(response.bed_duration.split(":")[0], 10);
						this.bedForm.controls.bed_duration.setValue(response.bed_duration);
						this.bedForm.patchValue(mappedData)
						this.loadBuildings(mappedData.hospital);
						this.loadFloors(mappedData.building);
						this.wardList();
						this.pageConfigWard.department_uuid = mappedData.department;
						this.roomList.pageConfigV2.ward_id = mappedData.room_info.ward.id;
						this.roomList.loadDataFromServerV2();
						this.department.loadDataFromServer();
						this.building.loadDataFromServer();
						this.floor.loadDataFromServer();
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
			this.formService.setInitialFormValue(this.bedForm.value);
		}
		
	}

  public hospitalListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	public onHospitalInitialValueSet(data?: AutoCompleteOption<IHospital>): void {
		this.hospital.loadDataFromServer();
		if (data) {
			this.bedForm.controls.hospital.setValue(data.id);
			this.loadBuildings(data.id);
			this.department.loadDataFromServer();
		}
	}


	public departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			parentMsoIdUlids: [this.bedForm.controls.hospital.value ?? ""]
		};

		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

  pageConfigWard: IWardFilters = {
    page_no: 1,
    page_size: 50,

};

  public wardList() {
    this.wardSetupService
      .getAllWardsList(this.pageConfigWard)
      .pipe(
        this.pickFirstOrUntil(),
      )
      .subscribe({
        next: response => {
          let data: any[] = [];
          if (response && response.content) {
						response.content.map((item: any) => {
							data.push({
								label: item.ward_name,
								value: item.ward_name,
								id: item.id,
								data: item
							});
						});
					}
          this.wardOption = data;
          return this.wardOption  
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

  public pageConfigService: ICorpServiceItemFilter |any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    is_active: 1,
		is_billing:1
	};
  public serviceItemList: Array<AutoCompleteOption<any>> |any;

  public bedChargeApi = (filters: ICommonFiltersV2 | any) => {
    if(filters.search_text){
      filters.search_in = "item_id,item_name_english";
    }else {
      delete filters.search_in;
      delete filters.search_text;
    }
      return this.serviceItemWrapperService.getServiceItemListAutocomplete(filters);
  };

  getEnum(){
    this.sharedWrapperService.getRoomType({
      is_active: 1
    }).pipe().subscribe((response: any) => {
      this.roomTypeOption = response;
      return this.roomTypeOption;
    });
  }

  loadBuildings(hospitalId: string) {
	this.buildingWrapperService.getBuildingsForAutoComplete(hospitalId).subscribe(buildings => {
		this.buildingOption = buildings;
	});
}

buildingSelection(data: any) {
	this.bedForm.controls.building.setValue(data.id);
	this.bedForm.controls.floor.reset();
	this.loadFloors(data.id);
}

loadFloors(buildingId: any) {
	this.floorWrapperService.getBuildingFloorsForAutoComplete(buildingId).subscribe(floors => {
		this.floorOption = floors;
		//this.resetFloorFlag = !this.resetFloorFlag;
	});
}

floortSelectedChanges(data: any) {
	this.bedForm.controls.floor.setValue(data.id);
}

  public hospitalSelectionChanges(data: any) {
      this.bedForm.controls.department.reset();
	  this.resetBuildingFlag = !this.resetBuildingFlag;
	  this.resetFloorFlag = !this.resetFloorFlag;
	  this.resetDepartmentFlag = !this.resetDepartmentFlag;
	  this.loadBuildings(data.id);
      this.department.loadDataFromServer();
	}


  public departmentSelectionChanges(data: any) {
		// this.patientAppointmentForm.controls.department_name.setValue(data.value);
		this.bedForm.controls.ward.reset();
		this.bedForm.controls.room_no.reset();
    this.pageConfigWard.department_uuid = data.data.idUlid; //set-department
    this.wardList();
	}

  wardSelected(data: any) {
    this.bedForm.controls.nurse_station.setValue(data.data.station_name)
    this.bedForm.controls.room_no.reset();
    this.roomList.pageConfigV2.ward_id = data.id;
    this.roomList.loadDataFromServerV2();
  }

  roomNoSelection(data: any) {
    this.bedForm.controls.room_id.setValue(data.id)
	this.bedForm.controls.room_info.setValue(data.id)
  this.bedForm.controls.room_type.setValue(data?.data?.room_type?.room_type)
  }

  public dailyChargeSelectionChanges(data: any) {
    this.bedForm.controls.bed_daily_charge.setValue(data.id)
  }

  public hospitalChargeSelectionChanges(data: any) {
    this.bedForm.controls.bed_hospital_charge.setValue(data.id) 
  }

  public nurseChargeSelectionChanges(data: any) {
    this.bedForm.controls.bed_nursing_charge.setValue(data.id)
  }

  public otherChargeSelectionChanges(data: any) {
    this.bedForm.controls.bed_other_charge.setValue(data.id)
  }

  convertToTime(number:any) {
    return `${number < 10 ? '0' : ''}${number}:00`;
  }

  create(){
    let value:any = this.bedForm.value.bed_duration;
	if(value === undefined) value = '0';
    this.bedForm.controls.bed_duration.setValue(this.convertToTime(value['MIN_VALUE']))
    
    
    this.bedForm.markAllAsTouched();
		if (this.bedForm.invalid) {
			return;
		}

		this.isLoading = true;
    let payload = WardSetupBedPayload.mapFromFormModel(this.bedForm.getRawValue() as any);

		this.wardSetupService.
    postBedsItem(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (response:any) => {
          const successMessage = this.translocoService.translate(
						"bed_created_successfully",
						{},
						"wardSetup"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
  }

  update(){
    this.bedForm.markAllAsTouched();
		if (
			this.bedForm.invalid ||
			(this.data.isEditMode && this.formService.compareValues(this.bedForm.value, this.matDialogRef))
		) {
			return;
		}
		this.isLoading = true;
    let value:any = this.bedForm.value.bed_duration;
	if(value === undefined) value = '0';
    this.bedForm.controls.bed_duration.setValue(this.convertToTime(value['MIN_VALUE']))
		let payload:any = WardSetupBedPayload.mapFromFormModel(this.bedForm.getRawValue() as any);
		if(!isNumber(payload.room_info)){
			payload.room_info =	payload.room_info?.id
		}

		this.wardSetupService
			.updateBedsItemById(this.data.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"bed_updated_successfully",
						{},
						"wardSetup"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
  }
}
