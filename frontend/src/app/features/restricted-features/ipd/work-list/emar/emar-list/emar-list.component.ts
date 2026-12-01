import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { BaseComponent } from '@shared/components/base/base.component';
import { OrderTypeEnum } from '@shared/enums/ipd-order-sheet.enm';
import { formatDateTime, formatLocalDateTime, formatTime, getCurrentLocalTime, parseDate } from '@shared/functions';
import { IEmarList } from '@shared/models/interfaces/http/IEmarList';
import { MedicationAdministrationDialogComponent } from '../medication-administration-dialog/medication-administration-dialog.component';
import { MODAL_WIDTH_SM } from '@shared/constants/utility';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { EmarStatusEnum } from '@shared/enums/ipd-emar-status.enum';
import { DATETIME_DISPLAY_FORMAT, DAYJS_DATE_FORMAT} from '@shared/constants/date-time';

@Component({
  selector: 'app-emar-list',
  templateUrl: './emar-list.component.html',
  styleUrls: ['./emar-list.component.scss']
})
export class EmarListComponent extends BaseComponent implements  OnInit, OnChanges{
  @Input() emarStatus: any;
  @Input() emarData: IEmarList[] | any = [];
  @Input() date: any;
  @Output() isUpdated: EventEmitter<string> = new EventEmitter<string>();
  public emarStatusEnum = EmarStatusEnum;
  public EMPTY = "Empty";
  public dateTimeFormat = DATETIME_DISPLAY_FORMAT;
  currentTime = getCurrentLocalTime('HH')

  public timePosition:any = {
      '00': '17',
      '01': '21',
      '02': '24',
      '03': '27',
      '04': '31',
      '05': '34.5',
      '06': '38',
      '07': '41.5',
      '08': '45',
      '09': '48.5',
      '10': '52',
      '11': '55.5',
      '12': '59',
      '13': '63',
      '14': '65.5',
      '15': '69.5',
      '16': '73.5',
      '17': '77',
      '18': '80.5',
      '19': '84',
      '20': '87.5',
      '21': '91',
      '22': '94.5',
      '23': '98',
  }
  public orderTypeEnum = OrderTypeEnum;
  public onGoingStart: boolean = false;
  public onGoingEndCodeLapse: boolean = false;
  public getEndDate:string;
  public COMPLETED:string = "Completed";
  public ONGOING_COMPLETED:string = "Ongoing Completed";
  public isViewOnly: boolean = false;

  constructor(
    private matDialog: MatDialog,
    private ipdRequestStateService: IPDRequestStateService
	) {
		super();
	}

    ngOnInit(): void {
      this.ipdRequestStateService._currentIPDAdmission$.pipe(this.pickUntil()).subscribe(res => {
        if (res?.is_discharged) this.isViewOnly = true;
      });
    }
    
    ngOnChanges(changes: SimpleChanges): void {
      if(changes["emarData"]) {
          this.mapStatuses();
      }
      if(changes["date"]) {}
    }

  openDialog(values:any,row:any) {
    if (this.isViewOnly) return;

    if (values.emar_status.name === this.emarStatusEnum.ONGOING &&
      row?.patient_emars.some((obj: any) => obj.emar_status?.name === this.COMPLETED)) {
      return;
    }
    this.onGoingStart = false;
    let onGoingCurrentTimeCheck = values?.frequency_time <= getCurrentLocalTime('HH:mm:ss');

    row?.patient_emars?.forEach((ele:any) => {
      if(ele?.on_going_status === 1){
          this.onGoingStart = true;
      }
    });
    this.matDialog
      .open(MedicationAdministrationDialogComponent, {
        autoFocus: false,
        width:MODAL_WIDTH_SM,
        data: {
          department: this.ipdRequestStateService.currentIPDAdmission?.department_uuid,
          viewData: row,
          value:values,
          date:formatLocalDateTime(this.date, "DD-MM-YYYY"),
          clickedStatus:values?.emar_status?.name,
          noOngoing:!onGoingCurrentTimeCheck ? true : false,
          onGoStarted: this.onGoingStart
        }
      })
      .afterClosed()
      .pipe(this.pickUntil())
      .subscribe({
        next: res => {
          if(res){
            this.isUpdated.emit('updated');
            // this.matDialog.closeAll();
          }
        }
      });
  }

  
  public mapStatuses() {
    try {
      this.emarData?.forEach((ele: any) => {
        if (ele.patient_emars.length === 0) {
          const allHours = Array.from({ length: 24 }, (_, i) => this.createTimeString(i));
          const tempData = allHours.map(time => ({
            emar_status: {
              name: this.EMPTY,
              enum_type: "emar_status"
            },
            frequency_time: time,
            frequency_date: formatLocalDateTime(this.date, "DD-MM-YYYY")
          }));
          
         if(ele.prescription_item.length >0) {
          let freqTimes = this.getFrequencyTimings(ele.prescription_item); //freq-times 
           tempData.forEach(res => {
            let splitTime = res.frequency_time.split(":").slice(0, 2).join(":");
             freqTimes.forEach((ft:any) => {
               if (ft.includes(splitTime)) {
                 res.emar_status = {
                   name: this.emarStatusEnum.TO_BE_TAKEN,
                   enum_type: "emar_status"
                 }
               }
             });
           });
          ele.patient_emars = tempData;
         }
        }
        else {
          ele.patient_emars.forEach((item: any, idx: number) => {
            const allHours = Array.from({ length: 24 }, (_, i) => this.createTimeString(i));
            const existingTimes = ele.patient_emars.map((emar: any) => emar.frequency_time);
            ele.patient_emars = allHours.map(time => {
              if (!existingTimes.includes(time)) {
                return {
                  emar_status: {
                    name: this.EMPTY,
                    enum_type: "emar_status"
                  },
                  frequency_time: time,
                  frequency_date: formatLocalDateTime(this.date, "DD-MM-YYYY"),
                };
              }
              return ele.patient_emars.find((emar: any) => emar.frequency_time === time);
            });
          });
          
          // To-be-taken
          let freqTimes = this.getFrequencyTimings(ele.prescription_item);
          ele.patient_emars.forEach((res: any) => {
            if (res.emar_status.name !== this.emarStatusEnum.SKIPPED && res.emar_status.name !== this.emarStatusEnum.MISSED
              && res.emar_status.name !== this.emarStatusEnum.TAKEN
            ) {
              let splitTime = res.frequency_time.split(":").slice(0, 2).join(":");
              freqTimes.forEach((ft: any) => {
                if (ft.includes(splitTime)) {
                  res.emar_status = {
                    name: this.emarStatusEnum.TO_BE_TAKEN,
                    enum_type: "emar_status"
                  }
                }
              });
            }
          });
        }
        //Inactive
        if (ele.is_off === 1) {
          //let offTime: any = ele.off_date_time.split(" ")[1].slice(0, 5);
          ele.patient_emars.forEach((data: any) => {
            // if (data.frequency_time.slice(0, 5) > offTime) {
              data.emar_status.name = 'Inactive';
              //data.emar_status.id = this.getStatus('Inactive')?.id;
            // }
          });
        }
        let startDate = formatLocalDateTime(parseDate(ele.start_date_time, DAYJS_DATE_FORMAT),DAYJS_DATE_FORMAT) ?? null;
        let startTime = ele.start_date_time.split(" ")[1].slice(0, 5);
        if (startDate) {
          ele.patient_emars.forEach((data: any) => {
            let freqTimes = this.getFrequencyTimings(ele.prescription_item);
            freqTimes.forEach((ft:any) => {
              ft.forEach((arr:any) => {
                if (arr < startTime) {
                  if(data.emar_status.name !== this.emarStatusEnum.MISSED && data.emar_status.name !== this.emarStatusEnum.SKIPPED
                    && data.emar_status.name !== this.emarStatusEnum.TAKEN
                  ){
                  if (arr === data.frequency_time.slice(0, 5) && 
                  this.createTimeString(this.currentTime).slice(0, 5) >= data.frequency_time.slice(0, 5)) {
                    data.emar_status.name = 'Inactive';
                  }
                  }
                }
              });
            });
          });
        }

        //On-going
        const getOngoingStatus = ele.patient_emars.find((obj:any) => obj.on_going_status === 1)?.frequency_time;
        const getOngoingEndStatus = ele.patient_emars.find((obj:any) => obj.on_going_status === 1)?.on_going_end;
        const currentTime = getCurrentLocalTime('HH:mm');
        if (getOngoingStatus) {
          let params1 = getOngoingEndStatus ? Number(this.getTimeSplitter(getOngoingEndStatus)) : Number(this.getHourFromTimeString(currentTime));
          let params2 = Number(this.getHourFromTimeString(getOngoingStatus));
          const particulatHrs = Array.from({ length: params1 - params2 }, (_, i) => this.createTimeString(params1 - i));
          const patTempData = particulatHrs.map(time => ({
            emar_status: {
              name: this.emarStatusEnum.ONGOING,
              enum_type: "emar_status"
            },
            frequency_time: time,
            frequency_date: formatLocalDateTime(this.date, "DD-MM-YYYY")
          }));
          //ongoing-end-setup
          let onGoingEnd:any = "";
          const updatedToOngoing = ele.patient_emars.map((obj1: any) => {
            if (obj1?.emar_status.name === this.COMPLETED) {
              onGoingEnd = this.getTimeSplitter(obj1?.on_going_end);
              this.onGoingEndCodeLapse = true;
            }
            if (patTempData.some(obj2 => obj1.frequency_time === obj2.frequency_time)) {
              return {
                ...obj1, emar_status: {
                  name: this.emarStatusEnum.ONGOING,
                  enum_type: "emar_status"
                },
              };
            }
            return obj1;
          });
          ele.patient_emars = updatedToOngoing;

          //on-going-end check-area
          ele.patient_emars.map((check: any) => {
            if (this.onGoingEndCodeLapse && this.getNumberToTimeString(onGoingEnd) === check?.frequency_time) {
              check.emar_status.name = this.ONGOING_COMPLETED;
              this.onGoingEndCodeLapse = false;
            }

          });
        }
      });
    }
    catch(error) { 
      console.log(error,'Err');
    }
  }

  // mapStatuses helper-functions
  createTimeString(hour:any) {
    return `${String(hour).padStart(2, '0')}:00:00`;
  }

  getStatus(value:any) {
    const status = this.emarStatus.find((item:any) => item.value === value);
    return status ? { value: status.value, id: status.id } : null;
  }

  public getFrequencyTimings(data: any) {
    let frequencyTimes = data.map((obj: any) => {
      return obj.frequency_id ? obj.frequency_id.frequency_time_obj : [];
    });
    
    return frequencyTimes;
  }

  convertDate(value: string | any): string {
    if (!value) return value ?? '-';
    
    
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      const [date, time] = value.split(' ');
      return date;
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  getTimeSplitter(timestamp: any) {
    //const timestamp = '2024-08-20T14:02:00';
    const date = new Date(timestamp);

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    const timeOnly = `${hours}:${minutes}:${seconds}`;
    return this.getHourFromTimeString(timeOnly)
  }

  getHourFromTimeString(timeString:any) {
    return parseInt(timeString.split(':')[0], 10);
  }

  getNumberToTimeString(hours:any) {
    const padZero = (num:number) => String(num).padStart(2, '0');
    return `${padZero(Math.min(Math.max(hours, 0), 23))}:00:00`;
}

  addHour(timeString:any) {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes);
    date.setHours(date.getHours() + 1);
  
    const newHours = String(date.getHours()).padStart(2, '0');
    const newMinutes = String(date.getMinutes()).padStart(2, '0');
    return `${newHours}:${newMinutes}`;
  }

  getTime(item:any){
    return formatLocalDateTime(item?.updated_at, DATETIME_DISPLAY_FORMAT);
  }

  getOnGoAndComplete(other:any,type:string){
    if(type === 'start'){
      return formatLocalDateTime(other.patient_emars.find((obj:any) => obj.on_going_status === 1)?.created_at, DATETIME_DISPLAY_FORMAT)
    }
    else{
      return formatLocalDateTime(other.patient_emars.find((obj:any) => obj.on_going_status === 1)?.updated_at, DATETIME_DISPLAY_FORMAT)
    }
  }
}
