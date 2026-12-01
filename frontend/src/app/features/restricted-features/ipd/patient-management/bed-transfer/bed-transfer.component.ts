import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT, TIME_RESPONSE_FORMAT } from '@shared/constants/date-time';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { BedOccupancyEnum } from '@shared/enums/admit-request.enum';
import { StaffTypeEnum } from '@shared/enums/staff-type.enum';
import { concatLocalDateTime, formatDate, formatDateTime, formatLocalDate, formatLocalDateTime, formatTime, getCurrentLocalDateTime, getCurrentLocalTime, parseDate } from '@shared/functions';
import { IpdBedTransferForm } from '@shared/models/forms/ipd-patient-bed-transfer-request';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { IVitalSignFilters } from '@shared/models/interfaces/filters/IVitalSignFilters';
import { IIPDDoctorPatientList } from '@shared/models/interfaces/http/IIPDDoctorPatientList';
import { IWardFilters } from '@shared/models/interfaces/http/IWardSetupWard';
import { IPDDoctorPatientListViewModel } from '@shared/models/view/ipd-doctor-patient-list.view';
import { IpdPatientBedTransferViewModel } from '@shared/models/view/ipd-patient-bed-transfer.view';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { IpdBedTransferWrapperService } from '@shared/services/local-services/wrapper/ipd-bed-transfer-wrapper.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { WardSetupWrapperService } from '@shared/services/local-services/wrapper/ward-setup-wrapper.service';
import { SelectComponent } from '@ui/controls/select/select.component';
import { getCurrentInstitution } from "@shared/functions/utility.functions";
import { EMPTY, forkJoin } from 'rxjs';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { FacilityResourceTypesEnum } from '@shared/enums/facility-resource-types.enum';
import { NurseStationTypeEnum } from '@shared/enums/nurse-station-type.enum';
import { IpdWrapperService } from '@shared/services/local-services/wrapper/ipd-wrapper.service.';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-bed-transfer',
  templateUrl: './bed-transfer.component.html',
  styleUrls: ['./bed-transfer.component.scss']
})
export class BedTransferComponent extends BaseComponent implements OnInit  {
  @ViewChild("wardSelect") wardSelect: SelectComponent;
  @ViewChild("bedSelect") bedSelect: SelectComponent;
  public viewData:any;
  public editData:any;
  public currentAdmissionDetails: IIPDDoctorPatientList | any;
  public bedTransferLists:IpdPatientBedTransferViewModel|any;
  public bedStatusEnum = BedOccupancyEnum;
  public admissionId:number;
  public currentBedDetails:any;
  public isView:boolean = false;
  public isEdit:boolean = false;
  public isReadOnly:boolean = false;
  public totalItems:number = 0;
  public isWard:boolean = false;
  public isBed:boolean = false;
  public isNewChanges:boolean = false;
  public isHoldCheckbox:boolean = false;
  @Input () userType:any;
  public isReCall:boolean = true;
  // @Output() refresh: EventEmitter<any> = new EventEmitter<any>();
  public bedTransferRequestFormGroup: FormGroup<IpdBedTransferForm>;
	public wardSelectedPageConfig: IWardFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    search_in:'ward_name',
	};

  public bedSelectedPageConfig: IWardFilters  = {
    page_no: 1,
    page_size: 300,
     search_in:'bed_no'
};
public bookedBedConfig: IVitalSignFilters = {
  sort_as:'desc',
  sort_on:'id',
};

public bedPageConfig: IWardFilters = {
  page_no: 1,
  page_size: DEFAULT_PAGE_SIZE,
};
public isEnumDataLoading:boolean;

isViewOnly: boolean = true;

public stationUUID:any;

  constructor(
		private translocoService: TranslocoService,
    private authenticationService:AuthenticationService,
    private ipdBedTransferService: IpdBedTransferWrapperService,
    private ipdRequestStateService: IPDRequestStateService,
    private fb: FormBuilder,
    private  wardSetupService: WardSetupWrapperService,
    private _opdWrapperService: OpdWrapperService,
    private masterDataService: MasterDataService,
    private ipdWrapperService: IpdWrapperService,
    private utilityService: UtilityService,
    private activatedRoute: ActivatedRoute,

	) {
		super();
	}

  ngOnInit() {
    this.userType === StaffTypeEnum.DOCTOR ? this.isReadOnly = true : false;
    this.getFacilityStationTypeEnum();

    // this.ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(res => {
    //   if (res?.isSaveAllTriggered) {
    //     this.onSaveAll()
    //   }
    // });

    this.ipdRequestStateService._currentIPDAdmission$
    .pipe(this.pickUntil())
    .subscribe(res => {
      if (res) {
        this.currentAdmissionDetails = res;
        let details:any[] = this.currentAdmissionDetails.bed;
        details.forEach((ele:any) => {
          if(ele.admission_bed_status = this.bedStatusEnum.OCCUPIED) {
             this.currentBedDetails =  {bed:ele?.bed_info?.bed_no,id:ele?.bed_info?.id}
          }
        })
        this.admissionId = res?.id;
        this.bookedBedConfig.admission_id = this.admissionId; 
        this.formInit();
      }
    });
    //this.getBookedBedsList();  
    this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
  }

  private formInit() {
		this.bedTransferRequestFormGroup = this.fb.group<IpdBedTransferForm>(new IpdBedTransferForm());
  }

  public valuesChange(event:any){
    this.isWard = ! this.isWard;
  }

  public valuesChangeWard(event:any){
    this.isBed = ! this.isBed;
  }

  public onSelect(data:boolean){
    data ? this.isHoldCheckbox = true : this.isHoldCheckbox = false;
    this.bedTransferRequestFormGroup.controls.is_hold.setValue(data ? 1 : 0)
  }

  public wardListApi = (filter: IWardFilters) => {
    if(this.bedTransferRequestFormGroup.controls.to_station.value){
      filter.station_uuid = this.bedTransferRequestFormGroup.controls.to_station.value;
		  return this.wardSetupService.getAllWardForAutoComplete(filter).pipe();
    }
    else{
      return EMPTY;
    }
	}

  public facilityResourceType: number;
	public stationType: number;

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
					this.stationType = nurseResp.items.find(value => value.label === NurseStationTypeEnum.IPD)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}


  public nurseStationListApi = (pageConfig: ICommonFilters , search: string) => {
    pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
    pageConfig.q.filters = {
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
    pageConfig.q.searches = {
			title: search
		};
    // pageConfig.q.filters.departmentIdUlids = [this.currentAdmissionDetails.department_uuid];
    // pageConfig.q.filters.hospital = this.currentAdmissionDetails.hospital_uuid;
		return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

  public bedListApi = (filter:IWardFilters) => {  
    if(this.bedTransferRequestFormGroup.controls.to_ward.value){
      filter.ward_id = parseInt(this.bedTransferRequestFormGroup.controls.to_ward.value);
      return this.wardSetupService.getAllBedForAutoComplete(filter).pipe();
    }
    else{
      return EMPTY;
    }
    
  }

  getData(receivedData:any){
    if (receivedData?.isEdit) { 
      this.isEdit = true;
      this.editData = receivedData;
      this.isView = false;
      this.patchForm();
    }
    else { 
      receivedData.date = parseDate(receivedData.start_date_time, DAYJS_DATE_FORMAT, DAYJS_DATE_FORMAT)
      receivedData.time = formatTime(receivedData.start_date_time.split(' ')[1], TIME_PAYLOAD_FORMAT)
      this.viewData = receivedData; 
      this.isView = true;
    }
  }

  refreshData(data:boolean){
    if(data){
      this.getBookedBedsList();
      this.bedTransferRequestFormGroup.reset();
    }
  }

  patchForm(){    
    this.bedTransferRequestFormGroup.patchValue({
      date: parseDate(this.editData?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT),
      time: formatTime(this.editData?.start_date_time.split(' ')[1], TIME_RESPONSE_FORMAT),
      note: this.editData?.note,
      is_hold: 0,
      to_station: this.editData?.bed_info?.room_info?.ward?.station_uuid,
    });
    this.isHoldCheckbox = false;

    this.wardSelect.loadDataFromServerV2();
    this.bedTransferRequestFormGroup.patchValue({
      to_ward: this.editData?.bed_info?.room_info?.ward?.id
    });

    this.bedSelect.loadDataFromServerV2();
    this.bedTransferRequestFormGroup.patchValue({
      bed_id: this.editData?.bed_info?.id,
    });
    if (this.editData.old_bed_info.bed_status.name === BedOccupancyEnum.HOLD) {
      this.isHoldCheckbox = true;
      this.bedTransferRequestFormGroup.patchValue({
        is_hold: 1
      });
    }
  }

  onAdd(){
    this.isView = false;
  }

  cancel(){
    this.isEdit = false;
    this.bedTransferRequestFormGroup.reset();
    this.isHoldCheckbox = false;
  }

  public onSaveAll() {
    if (this.bedTransferRequestFormGroup.valid) {
      let formValues:any = this.bedTransferRequestFormGroup.getRawValue();
      formValues.is_ipd_transfer = 1;
      delete formValues['to_station'];
      delete formValues['to_ward'];
      const formattedDateTime = concatLocalDateTime(formValues.date , formValues.time );
      formValues.time=formatDate(formattedDateTime,TIME_PAYLOAD_FORMAT)
      formValues.date=formatDate(formattedDateTime,DAYJS_DATE_FORMAT)
        this.ipdBedTransferService.toSaveBedTransfer(formValues, this.admissionId).pipe(this.pickUntil()).subscribe({
          
          next: response => {
          this.isReCall = false;
          this.getBookedBedsList();
          const successMsg =  this.translocoService.translate("Bed_Transfer_Success", {}, "ipd")
          this.utilityService.showSnackBarCloseLabel(successMsg)
          this.bedTransferRequestFormGroup.reset();
          this.isHoldCheckbox = false;
          if(this.isEdit) this.cancel();
          },
          error: err => {
            this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
          }
          
        });
    }
    else {
      this.bedTransferRequestFormGroup.markAllAsTouched();
    }
  }

  public bannerSet(){
     this.ipdWrapperService.getAdmissionById(this.admissionId).pipe(this.pickFirstOrUntil()).subscribe(res => {
      this.ipdRequestStateService.setCurrentIPDAdmission(res);
    });
  }

  public getBookedBedsList(){
    this.bannerSet();  
    this.ipdBedTransferService.getBedList(this.bookedBedConfig).pipe(this.pickUntil()).subscribe(res => {
      this.bedTransferLists = res.content ?? [];   
    });
    this.isReCall = true;
  }

  public findMostRecentUpdate(data: any) {
    const mostRecent = data.reduce((latest: any, current: any) => {
      return new Date(latest.updated_at) > new Date(current.updated_at) ? latest : current;
    });
    const criteria = (item: any, data: any) => item.id === data.id;
    data.forEach((item: any) => {
      if (criteria(item, mostRecent)) {
        if (item.old_bed_status === "Hold") item.isRecentHold = true;
      }
    });
    return data;
  }

  public setDate(date: any) {
      this.checkCurrentDateorNot(formatLocalDate(date as string, "DD-MM-YYYY"));
  }

  public checkCurrentDateorNot(checkDate:any){
    if (checkDate === getCurrentLocalDateTime('DD-MM-YYYY')) {
      this.bedTransferRequestFormGroup.controls.time.setValue(getCurrentLocalTime('HH:mm'))
    }
    else {
      this.bedTransferRequestFormGroup.controls.time.setValue('')
    }
  }
  
}
