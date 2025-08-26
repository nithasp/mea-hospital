import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { IFilterData } from '@shared/models/interfaces/computed/IFilter';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { IpdWrapperService } from '@shared/services/local-services/wrapper/ipd-wrapper.service.';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { ReleaseBedDialogComponent } from '../../../../admission-center/bed-overview/release-bed-dialog/release-bed-dialog.component';
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';
import { IpdBedTransferWrapperService } from '@shared/services/local-services/wrapper/ipd-bed-transfer-wrapper.service';
import { IpdBedTransferForm } from '@shared/models/forms/ipd-patient-bed-transfer-request';
import { IpdPatientBedTransferViewModel } from '@shared/models/view/ipd-patient-bed-transfer.view';
import { IIPDPatientBedTransfer } from '@shared/models/interfaces/http/IIPDPatientBedTransfer';
import { BedOccupancyEnum } from '@shared/enums/admit-request.enum';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { concatDateTime, formatDate, formatLocalDate, formatLocalDateTime, formatTime, formatUTCDateAndTimeToLocal, parseDate } from '@shared/functions';
import { DATE_PAYLOAD_FORMAT, DATETIME_DISPLAY_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT, TIME_RESPONSE_FORMAT } from '@shared/constants/date-time';
import { IVitalSignFilters } from '@shared/models/interfaces/filters/IVitalSignFilters';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';

@Component({
  selector: 'app-bed-transfer-list',
  templateUrl: './bed-transfer-list.component.html',
  styleUrls: ['./bed-transfer-list.component.scss']
})
export class BedTransferListComponent extends BaseComponent implements OnChanges, OnInit {
  @ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
  public bedListData: any;
  @Input () admissionId:any;
  @Input () isReadOnly:boolean = false;
  @Input () reCall:any;
  @Output() bookedBedChange: EventEmitter<any> = new EventEmitter<any>();
  @Output() ViewData: EventEmitter<any> = new EventEmitter<any>();
  @Output() refresh: EventEmitter<any> = new EventEmitter<any>();

  //public bedListData: any[] = []
  public columns: any[];
  public sessionFilterData: IFilterData;
  public isLoading = false;
  public isEnumLoading = false;
  public totalItems: number = 0;
  public isFilterEmpty: boolean = true;
  public pageConfig: IVitalSignFilters | any = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
    sort_as:'desc',
    sort_on:'id'
  };
  public bedStatusEnum = BedOccupancyEnum;
  public statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[BedOccupancyEnum.HOLD]: StatusEnum.purple,
			[BedOccupancyEnum.OCCUPIED]: StatusEnum.primary,
      [BedOccupancyEnum.VACANT]: StatusEnum.danger,
		})
	);
  isViewOnly: boolean = false;
 

  constructor(
    private activatedRoute: ActivatedRoute,
    private utilityService: UtilityService,
    private translocoService: TranslocoService,
    private authenticationService: AuthenticationService,
    private ipdRequestStateService:IPDRequestStateService,
    private ipdBedTransferService: IpdBedTransferWrapperService,
    private matDialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
    this.setTableConfig();
    this.ipdRequestStateService._currentIPDAdmission$
    .pipe(this.pickUntil())
    .subscribe(res => {
      this.admissionId = res?.id;
    })
    // setTimeout(() => {
    //   this.pageConfig.admission_id = this.admissionId;
    //   this.getBookedBedsList();
    // }, TABLE_LOAD_DELAY);
    if(this.admissionId){
      this.pageConfig.admission_id = this.admissionId;
      this.getBookedBedsList();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {    
    if(changes["reCall"]) this.getBookedBedsList();
  }

  public getBookedBedsList(){
    this.isLoading = true;
    this.ipdBedTransferService.getBedList(this.pageConfig).pipe(this.pickUntil()).subscribe({
      next: res => {
        this.bedListData = res.content ?? [];
        this.bedListData.forEach((viewData: { start_date_time: string }) => {
          viewData.start_date_time = formatUTCDateAndTimeToLocal(
            parseDate(viewData.start_date_time.split(' ')[0], DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT),
            formatTime(viewData.start_date_time.split(' ')[1], TIME_RESPONSE_FORMAT))
            .join(" ");
        });
        this.totalItems = res.total_elements ?? 0;
        this.isLoading = false;
      },
      error: err => {
        this.isLoading = false;
        this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    });
  }

  private setTableConfig() {
    this.columns = [
      {
        columnLabel: this.translocoService.selectTranslate("transfer_datetime", {}, "ipd"),
				valueFieldPath: ["start_date_time"],
				fieldId: "start_date_time",
        show: true,
				disabled: true,
        sortable: true,
      },
      {
        columnLabel: this.translocoService.selectTranslate("from_ward", {}, "ipd"),
				valueFieldPath: ["old_bed_info","room_info","ward","ward_name"],
				fieldId: "from_ward",
        show: true,
				disabled: true,
      },
      {
        columnLabel: this.translocoService.selectTranslate("from_bed", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "from_bed",
        show: true,
				disabled: true,
      },
      {
        columnLabel: this.translocoService.selectTranslate("to_ward", {}, "ipd"),
				valueFieldPath: ["bed_info","room_info","ward","ward_name"],
				fieldId: "to_ward",
        show: true,
				disabled: true
      },
      {
        columnLabel: this.translocoService.selectTranslate("to_bed", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "to_bed",
        show: true,
				disabled: true
      },
      {
        columnLabel: this.translocoService.selectTranslate("action", {}, "ipd"),
        valueFieldPath: null,
        fieldId: "action",
        cellTemplate: this.actionTemplate,
        pinned: "right",
        hide: this.isViewOnly
      }
    ];
  }

  public pageChanged(data: PageEvent) {
    this.setFilterPageV2(this.pageConfig, data);
    this.getBookedBedsList();
   
  }

  public sortChanged(data: Sort) {
    this.setSortFieldsV2(this.pageConfig, data);
    this.getBookedBedsList();
  }

  get pageNumber(): number {
    return (this.pageConfig.page_no as number) || 1;
  }

  public onView(data:any){
    delete data?.isEdit;
    this.ViewData.emit(data);
  } 

  public onEdit(data:any){
    data.isEdit = true;
    this.ViewData.emit(data);
  } 

  public releaseHold(data: any) {      
    let ID = data?.old_bed_info?.bed_no;
    console.log(data,'DATA');
		this.matDialog
			.open(ReleaseBedDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("release_bed_descrip", {id:ID}, "ipd"), 
					title: this.translocoService.selectTranslate("release_bed", {}, "admissionCenter"),
          icon:'warning-rounded',
					deleteActionCallback: () => this.ipdBedTransferService.releaseBedTransfer(data?.id),
          confirmText: 'Release',
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
          if (response) {
            const successMsg = this.translocoService.translate("Bed_Released_Successfully", {}, "admissionCenter")
            this.utilityService.showSnackBarCloseLabel(successMsg);
            this.refresh.emit(true);
            this.getBookedBedsList();
          }
				}
			});
	}

  public backToHold(data: any) {      
    let ID = data?.old_bed_info?.bed_no;
    console.log(data,'DATA');
    let payload = {
      bed_id: data?.bed_info?.id,
      note: data?.note,
      date: formatLocalDateTime(data?.start_date_time,DATE_PAYLOAD_FORMAT),
      time: formatLocalDateTime(data?.start_date_time, TIME_PAYLOAD_FORMAT),
      is_ipd_transfer: data?.is_ipd_transfer,
      is_hold: 0
    }
    
		this.matDialog
			.open(ReleaseBedDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("back_descrip", {id:ID}, "ipd"), 
					title: this.translocoService.selectTranslate("bac_to_hold", {}, "ipd"),
          icon:'reload',
					deleteActionCallback:  () => this.ipdBedTransferService.backToHold(data?.id,payload),
          confirmText: 'Back to hold',
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
          if (response) {
            const successMsg = this.translocoService.translate("Bed_Transfer_sent", {}, "ipd")
            this.utilityService.showSnackBarCloseLabel(successMsg);
            this.refresh.emit(true);
            this.getBookedBedsList();
          }
				}
			});
	}

  public deleteBedTransferRequest(id: any,old_data_id:any) {    
		this.matDialog
			.open( DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("delete_bed_descrip", {}, "ipd"), //set no. in description
					title: this.translocoService.selectTranslate("delete_btr", {}, "ipd"),
					deleteActionCallback: () => this.ipdBedTransferService.deleteBedTransfer(id,old_data_id),
          confirmText: 'Delete',
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
          if (response) {
            const successMsg = this.translocoService.translate("Deleted Successfully", {}, "ipd")
            this.utilityService.showSnackBarCloseLabel(successMsg);
            this.refresh.emit(true);
            this.getBookedBedsList();
          }
				},
        error: (err:any) =>{
          this.utilityService.displayErrorSnackbarWithMessage(err.error.data.toString())
        }
			});
	}

  acrossWardFlag(row:any){
    if(row.nurse_accept_status === 0 && row.is_transfer === 1){
      return true
    }
    else{
      return false;
    }
  }

  deleteConditionChecks(data:any){
    let newPC = {
      admission_id : this.admissionId,
      page_no: this.pageConfig.page_no,
      page_size: this.pageConfig.page_size,
      sort_as:'desc',
      sort_on:'id'
    }
    this.ipdBedTransferService.getBedList(newPC).pipe(this.pickUntil()).subscribe({
      next: res => {
        if(res.content){
          let old_infoID = this.getNextObjectById(res.content,data?.id);
          this.deleteBedTransferRequest(data?.id,old_infoID?.id)
        }
      },
      error: err => {
        this.isLoading = false;
        this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    });
  }

  getNextObjectById(arr: any, id: number) {
    const index = arr.findIndex((obj: any) => obj.id === id);
    // Check if the index is found and it's not the last object
    return (index !== -1 && index < arr.length - 1) ? arr[index + 1] : null;
  }

  menuCheck(row: any) {
    let condition_edit: any = row.new_bed_status === BedOccupancyEnum.OCCUPIED && row.nurse_accept_status !== 1 && row.is_transfer === 1;
    let condition_hold: any = row?.old_bed_info?.bed_status?.name === BedOccupancyEnum.HOLD;
    if (condition_edit === false && condition_hold === false) {
      return false
    }
    else {
      return true;
    }
  }

}
