import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { formatDate, getCurrentLocalDateTime, getDayOfTheWeek, getDifferenceBetweenTwoDates, isAfter, isAfterSameDay, isBeforeSameDay, isSame, parseDate, removeDuplicate, sortListOfDates} from '@shared/functions';
import { Chart } from 'angular-highcharts';
import { AddEditEventModalComponent } from './add-edit-event-modal/add-edit-event-modal.component';
import { DEFAULT_DIALOG_WIDTH } from '@shared/constants/utility';
import { AddEditVitalSignsModalComponent } from './add-edit-vital-signs-modal/add-edit-vital-signs-modal.component';
import { BaseComponent } from '@shared/components/base/base.component';
import { AddEventIpdsFormModal, VitalSignForm, VitalSignIpdFormModal, VitalSignIpdFormattedFormArray, VitalSignIpdFormattedFormArrayModal } from '@shared/models/forms/vital-sign.form';
import { DayValueTypeEnum, EventIconPath, TimeValueTypeEnum } from '@shared/enums/chart.enum';
import { VitalSignsWrapperService } from '@shared/services/local-services/wrapper/vital-signs-wrapper.service';
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';
import { TranslocoService } from '@jsverse/transloco';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { error } from 'highcharts';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';

@Component({
  selector: 'app-vital-sign-chart',
  templateUrl: './vital-sign-chart.component.html',
  styleUrls: ['./vital-sign-chart.component.scss']
})
export class VitalSignChartComponent extends BaseComponent implements OnInit, OnChanges {

  @Input() vitalSignForm: FormGroup<VitalSignForm>;
  @Input() vitalSignIpdFormArray: FormGroup<VitalSignIpdFormattedFormArray>;
  @Input() startDate: string;
  @Input() endDate: string;
  @Input() appointmentData?: string;
  @Input() operationDates:string[] = [];
  @Input() chartOptions: Highcharts.Options;
  @Input() availableDates: string[] = [];
	@Input() tooltipGenerator: (userOptions: any, index: number) => string;

  @Output() getNextWeekEventClicked: EventEmitter<void> = new EventEmitter<void>();
  @Output() getPerviousWeekEventClicked: EventEmitter<void> = new EventEmitter<void>();
  @Output() emitSaveAll:EventEmitter<boolean> = new EventEmitter<boolean>();

  public chart: Chart;
  public dateIndex: number;
  public timeIndex: number;
  public eventOption: Array<AutoCompleteOption<IEnumData>>
  public datePositions: { [key: string]: string } = {};


  constructor(
    private matDialog: MatDialog,
    private fb: FormBuilder,
    private vitalSignsWrapperService: VitalSignsWrapperService,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
    private sharedWrapperService:SharedWrapperService,
    private _cdr:ChangeDetectorRef,
		private _authenticationService: AuthenticationService
  ) {
    super()
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['vitalSignIpdFormArray']) {
      const newValue = changes['vitalSignIpdFormArray'].currentValue;
      if (newValue?.controls) {
        this.formattingEventToChartFromForm(newValue?.getRawValue());
        this.formattingLineChartFromForm(newValue?.getRawValue());
        this.availableDates = this.vitalSignIpdFormArray.getRawValue().item.map(vitalSing => vitalSing.date ?? '');
    this.availableDates = removeDuplicate(this.availableDates).map(_x=> {
      let itemData: string;
      if(_x){
        if(_x?.split('T').length > 1){
          itemData = parseDate(_x?.split('T')[0], 'YYYY-MM-DD', 'DD-MM-YYYY')
        }else {
          itemData = _x;
        }
      }
      else {
        itemData = _x;
      }
      return itemData;
    });
    this.operationDates = sortListOfDates(this.operationDates);
    this.availableDates = sortListOfDates(this.availableDates);
      }
    }
    if(changes['availableDates']){
      this.setOperationDateCount();
    }
  }

  ngOnInit(): void {
    if(!this.chartOptions.series){
      this.renderChart();
    }
    this.getEventEnum();
    this.setOperationDateCount();
  }


  getEventEnum(){
    let filters = {"enum_type": EnumTypesApiEnum.EVENT };
    this.sharedWrapperService.getEnumType(filters).pipe(this.pickFirstOrUntil()).subscribe((response: any) => {
      this.eventOption = response
    });
  }



  public getPerviousWeek() {
      this.getPerviousWeekEventClicked.emit();
  }

  public getNextWeek() {
    this.getNextWeekEventClicked.emit();
  }

  public openEventDialog(id:string = '', isEdit: boolean = false) {
    let eventIpdFormValue;
    // if(isFromClickEvent){
    //   id = `${this.dateIndex} ${this.timeIndex}`
    // }
    if(id){
      const index = id.split(' ');
      eventIpdFormValue = this.vitalSignIpdFormArray.controls.item.at(Number(index[0])).controls.event.at(Number(index[1])).value;
    }else {
      eventIpdFormValue = this.vitalSignIpdFormArray.controls.item.at(this.dateIndex).controls.event.at(this.timeIndex).value;
    }
    this.matDialog.open(AddEditEventModalComponent, {
      data: {
        isEditMode: isEdit,
        width: DEFAULT_DIALOG_WIDTH,
        eventIpdFormValue: eventIpdFormValue,
        eventOption: this.eventOption
      }
    }).afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res) => {
      if(res.isDelete){
          this.deleteEventOpenModal()
      }
      else if(res.date)
      this.formattingEventToChart(res,id)
    })
  }

  private formattingEventToChartFromForm(res: VitalSignIpdFormattedFormArrayModal){
    const scatterEventPlot:any = [];
        res.item.map((item, dateIndex) => {
            item.event.map((eventData,timeIndex) =>{
              if(eventData.event_id){
                const localDate = this.getDayNumberOfTheDate(item.date);
                const self = this;
                const plotPoint = Number(DayValueTypeEnum[localDate]) + Number(TimeValueTypeEnum[eventData.time ?? '2:00']);
                const eventId = `${dateIndex} ${timeIndex}`;
								const isUtC = (eventData.date?.split("T")?.length ?? 0) > 1;
								let curDate: string = eventData.date as string;

								if(isUtC) {
									curDate = parseDate(eventData.date?.split("T")[0] as string, "YYYY-MM-DD", "DD-MM-YYYY");
								}

								const currentUserName = [this._authenticationService.currentUser.firstName, this._authenticationService.currentUser.lastName].join(" ");
                let eventPlots:any = {
                  type: "scatter",
                  yAxis: 0,
                  data: [[plotPoint, 35.5, eventData.event_id_name, eventData.note, curDate, eventData.time, eventData.updated_by ?? currentUserName]],
									keys: ["x", "y", "eventType", "eventNote", "date", "time", "updatedBy"],
                  color: 'red',
                  id: `${dateIndex} ${timeIndex}`,
									chart_id: "event",
                  marker: {
                    symbol: `url(${EventIconPath[eventData.event_id_name?.toString() ?? 'o']})`,
                    height: 30,
                    width: 30
                  },
                  events: {
                    click: function (event:any,) {
                      self.openEventDialog(eventId);
                    }
                  }
                };
                scatterEventPlot.push(eventPlots);
                if(eventData.event_id_name === 'Operation'){
                  this.operationDates.push(eventData.date ?? '')
                }


              }
            })
          })
          if (this.chartOptions?.series) {
            if(scatterEventPlot.length > 0) {
              this.chartOptions.series  = this.chartOptions.series?.filter(item => item.type !== 'scatter')
              this.chartOptions.series?.push(...scatterEventPlot);
              this.chart = new Chart(this.chartOptions);
            }
            else{
              this.chartOptions.series  = this.chartOptions?.series?.filter(item => item.type !== 'scatter');

          }
        this.chart = new Chart(this.chartOptions);
        this.operationDates = removeDuplicate(this.operationDates);
        this.datePositions = {};
        this.setOperationDateCount()
      }
  }

  private formattingLineChartFromForm(res: VitalSignIpdFormattedFormArrayModal){
   const pulseRate:any = [];
   const temperatureRate:any = [];
   const vitalSignFormValues = res.item.map(item => item.vital_sign_ipd_requests);
    vitalSignFormValues.forEach(item => {
      item?.map(vitalSign => {
				const isUtC = (vitalSign?.date?.split("T")?.length ?? 0) > 1;
				let curDate: string = vitalSign.date as string;

				if(isUtC) {
					curDate = parseDate(vitalSign.date?.split("T")[0] as string, "YYYY-MM-DD", "DD-MM-YYYY");
				}
        const localDate =  this.getDayNumberOfTheDate(curDate);
        const xAxisPoint = Number(DayValueTypeEnum[localDate]) + Number(TimeValueTypeEnum[vitalSign.time ?? '02:00']);
        const pulseRatePlotPoint = [xAxisPoint , Number(vitalSign.pr) || null, vitalSign.temp, vitalSign.pr, curDate, vitalSign.time, vitalSign.updated_by_name];
        const temperaturePlotPoint = [xAxisPoint , Number(vitalSign.temp) || null, vitalSign.temp, vitalSign.pr, curDate, vitalSign.time, vitalSign.updated_by_name];
        pulseRate.push(pulseRatePlotPoint);
        temperatureRate.push(temperaturePlotPoint);
      })
    })

    const series:any = [{
      type: "line",
      yAxis: 0,
      id: 'temperature',
			chart_id: "temperature",
      data: temperatureRate,
			keys: ["x", "y", "temp", "pr", "date", "time", "updatedBy"],
      color: '#3FC9FF',
      marker: {
        enabled: true,
        symbol: 'circle',
       radius: 7
      },
			connectNulls: true
    }, {
      type: "line",
      yAxis: 1,
      id: 'pulse',
			chart_id: "pulse_rate",
      data: pulseRate,
      keys: ["x", "y", "temp", "pr", "date", "time", "updatedBy"],
      color: '#F57D71',
      marker: {
        enabled: true,
        symbol: 'circle',
        radius: 7
      },
			connectNulls: true
    },
    ]
    if (this.chartOptions?.series) {
      const temperatureIndex =   this.chartOptions.series.findIndex(_x => _x.id === 'temperature');
      if(temperatureIndex >= 0){
        this.chartOptions.series.splice(temperatureIndex , 1);
      }
      const pulseIndex = this.chartOptions.series.findIndex(_x => _x.id === 'pulse');
      if(pulseIndex >= 0){
        this.chartOptions.series.splice(pulseIndex , 1);
      }
      this.chartOptions.series.push(...series)
    } else {
      this.chartOptions.series = series;
    }
    this.chart = new Chart(this.chartOptions);
  }


  private formattingEventToChart(res:AddEventIpdsFormModal, id:string = '', dateIndex = this.dateIndex, timeIndex = this.timeIndex) {

    this.vitalSignIpdFormArray.controls.item.at(dateIndex).controls.event.at(timeIndex).patchValue(res)
      const eventFormValue = this.vitalSignIpdFormArray.controls.item.at(dateIndex).controls.event.at(timeIndex).value;
      const localDate =  this.getDayNumberOfTheDate(eventFormValue.date ?? '');
      const self = this;
      const plotPoint = Number(DayValueTypeEnum[localDate]) + Number(TimeValueTypeEnum[eventFormValue.time ?? '02:00']);
      const eventId = `${dateIndex} ${timeIndex}`;

			const isUtC = (eventFormValue.date?.split("T")?.length ?? 0) > 1;
			let curDate: string = eventFormValue.date as string;

			if(isUtC) {
				curDate = parseDate(eventFormValue.date?.split("T")[0] as string, "YYYY-MM-DD", "DD-MM-YYYY");
			}

			const currentUserName = [this._authenticationService.currentUser.firstName, this._authenticationService.currentUser.lastName].join(" ");

      let eventPlots:any = {
        type: "scatter",
        yAxis: 0,
        data: [[plotPoint, 35.5, eventFormValue.event_id_name, eventFormValue.note, curDate, eventFormValue.time, eventFormValue.updated_by ?? currentUserName]],
        color: 'red',
        id: `${dateIndex} ${timeIndex}`,
				chart_id: "event",
				keys: ["x", "y", "eventType", "eventNote", "date", "time", "updatedBy"],
        marker: {
          symbol: `url(${EventIconPath[eventFormValue.event_id_name?.toString() ?? 'o']})`,
          height: 30,
          width: 30
        },
        events: {
          click: function (event:any,) {
            self.openEventDialog(eventId);
          }
        }
      };
        if(eventFormValue.event_id_name === 'Operation'){
          this.operationDates.push(eventFormValue.date ?? '')
        }
      if (this.chartOptions.series) {
        if(id){
          eventPlots = [...this.chartOptions.series,eventPlots]
          this.chartOptions.series = eventPlots;
        } else {
          this.chartOptions.series.push(eventPlots);
        }
        }

        this.operationDates = removeDuplicate(this.operationDates);
        this.datePositions = {};
        this.setOperationDateCount()
      this.chart = new Chart(this.chartOptions);
  }

  public openVitalSingsDialog(isEdit:boolean = false) {
    const vitalSignFormValue = this.vitalSignIpdFormArray.controls.item.at(this.dateIndex).controls.vital_sign_ipd_requests.at(this.timeIndex).value;
    this.matDialog.open(AddEditVitalSignsModalComponent, {
      data: {
        isEditMode: isEdit,
        width: DEFAULT_DIALOG_WIDTH,
        vitalSignFormValue: vitalSignFormValue
      }
    }).afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res) => {
      if(res.isDelete){
          this.deleteVitalSignOpenModal();
      }else if(res.time) {
        this.formattingVitalSingsToChart(res);
      }
    })
  }

  private formattingVitalSingsToChart(res:VitalSignIpdFormModal){
    this.vitalSignIpdFormArray.controls.item.at(this.dateIndex).controls.vital_sign_ipd_requests.at(this.timeIndex).patchValue(res);
    const vitalSignFormValues = this.vitalSignIpdFormArray.controls.item.value.map(_x => _x.vital_sign_ipd_requests);
    const pulseRate:any = [];
    const temperatureRate:any = [];
    vitalSignFormValues.forEach(item => {
      item?.map(vitalSign => {
				const isUtC = (vitalSign.date?.split("T")?.length ?? 0) > 1;
				let curDate: string = vitalSign.date as string;

				if(isUtC) {
					curDate = parseDate(vitalSign.date?.split("T")[0] as string, "YYYY-MM-DD", "DD-MM-YYYY");
				}

				const currentUserName = [this._authenticationService.currentUser.firstName, this._authenticationService.currentUser.lastName].join(" ");
        const localDate = this.getDayNumberOfTheDate(curDate ?? '');
        const xAxisPoint = Number(DayValueTypeEnum[localDate]) + Number(TimeValueTypeEnum[vitalSign.time ?? '02:00']);
        const pulseRatePlotPoint = [xAxisPoint , Number(vitalSign.pr) || null, vitalSign.temp, vitalSign.pr, curDate, vitalSign.time, currentUserName];
        const temperaturePlotPoint = [xAxisPoint , Number(vitalSign.temp) || null, vitalSign.temp, vitalSign.pr, curDate, vitalSign.time, currentUserName];
        pulseRate.push(pulseRatePlotPoint);
        temperatureRate.push(temperaturePlotPoint)
      })
    })
    const series:any = [{
      type: "line",
      yAxis: 0,
      id: 'temperature',
      data: temperatureRate,
			chart_id: "temperature",
      keys: ["x", "y", "temp", "pr", "date", "time", "updatedBy"],
      color: '#3FC9FF',
      marker: {
        enabled: true,
        symbol: 'circle',
       radius: 7
      },
			connectNulls: true
    }, {
      type: "line",
      yAxis: 1,
      id: 'pulse',
      data: pulseRate,
			chart_id: "pulse_rate",
      keys: ["x", "y", "temp", "pr", "date", "time", "updatedBy"],
      color: '#F57D71',
      marker: {
        enabled: true,
        symbol: 'circle',
       radius: 7
      },
			connectNulls: true
    },
    ]
    if (this.chartOptions.series) {
      const temperatureIndex =   this.chartOptions.series.findIndex(_x => _x.id === 'temperature');
     if(temperatureIndex >= 0){
       this.chartOptions.series.splice(temperatureIndex , 1);
     }
      const pulseIndex = this.chartOptions.series.findIndex(_x => _x.id === 'pulse');
      if(pulseIndex >= 0){
        this.chartOptions.series.splice(pulseIndex , 1);
      }
      this.chartOptions.series.push(...series)
    } else {
      this.chartOptions.series = series;
    }
    this.chart = new Chart(this.chartOptions);
  }


  private deleteVitalSignOpenModal(){
    this.matDialog
      .open(DeleteDialogWrapperComponent, {
        autoFocus: false,
        width: "400px",
        data: {
          description: this.translocoService.selectTranslate(
            "delete_vital_sign_description",
            {},
            "ipd"
          ),
          title: this.translocoService.selectTranslate("delete_vital_sign", {}, "ipd"),
          isNoCallBack: true,

        }
      }).afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res) => {
        if(res){
          this.removingVitalSignFromForm();
        }
      })
  }

  private deleteEventOpenModal(){
    this.matDialog.open(DeleteDialogWrapperComponent, {
      autoFocus: false,
      width: "400px",
      data: {
        description: this.translocoService.selectTranslate(
          "delete_event_event_description",
          {},
          "ipd"
        ),
        title: this.translocoService.selectTranslate("delete_event", {}, "ipd"),
        isNoCallBack: true,

      }
    }).afterClosed().pipe(this.pickFirstOrUntil()).subscribe((res) => {
      if(res){
        this.removingEventFromForm()
      }
    })
  }



  private removingEventFromForm(){
  // const eventValue = this.vitalSignIpdFormArray.controls.item.at(this.dateIndex).controls.event.at(this.timeIndex).getRawValue();
  //         if(eventValue.id){
  //           this.vitalSignsWrapperService.deleteEvent(eventValue.id).pipe(this.pickFirstOrUntil())
  //           .subscribe({
  //             next: ()=> {
  //               //  this.deleteEventFromForm()
  //               this.deleteEventFromForm()
  //             },
  //             error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
  //           })
  //         }else {
            this.deleteEventFromForm()
          // }
  }

  private deleteEventFromForm(){
    this.vitalSignIpdFormArray.controls.item.at(this.dateIndex).controls.event.at(this.timeIndex).patchValue({
      is_active : null,
      event_id : null,
      event_id_name: null,
      note : null,
  });
  const successMessage =this.translocoService.translate("event_deleted_successfully", {}, "ipd")
  this.utilityService.showSnackBarCloseLabel(successMessage);
  const eventFormValues = this.vitalSignIpdFormArray.getRawValue();
  const scatterEventPlot:any = [];
     eventFormValues.item.map((item, dateIndex) => {
          item.event.map((eventData,timeIndex) =>{
            if(eventData.event_id){
              const localDate = this.getDayNumberOfTheDate(item.date ?? '');
              const self = this;
              const plotPoint = Number(DayValueTypeEnum[localDate]) + Number(TimeValueTypeEnum[eventData.time ?? '02:00']);
              const eventId = `${dateIndex} ${timeIndex}`;
							const isUtC = (eventData.date?.split("T")?.length ?? 0) > 1;
							let curDate: string = eventData.date as string;

							if(isUtC) {
								curDate = parseDate(eventData.date?.split("T")[0] as string, "YYYY-MM-DD", "DD-MM-YYYY");
							}

							const currentUserName = [this._authenticationService.currentUser.firstName, this._authenticationService.currentUser.lastName].join(" ");

              let eventPlots:any = {
                type: "scatter",
                yAxis: 0,
                data: [[plotPoint, 35.5, eventData.event_id_name, eventData.note, curDate, eventData.time, eventData.updated_by ?? currentUserName]],
								chart_id: "event",
								keys: ["x", "y", "eventType", "eventNote", "date", "time", "updatedBy"],
                color: 'red',
                id: `${dateIndex} ${timeIndex}`,
                marker: {
                  symbol: `url(${EventIconPath[eventData.event_id_name?.toString() ?? 'o']})`,
                  height: 30,
                  width: 30
                },
                events: {
                  click: function (event:any,) {
                    self.openEventDialog(eventId);
                  }
                }
              };
              scatterEventPlot.push(eventPlots);
              if(eventData.event_id_name === 'Operation'){
                this.operationDates.push(eventData.date ?? '')
              }

            }
          })
        })
    if(scatterEventPlot.length > 0) {
      this.chartOptions.series  = this.chartOptions.series?.filter(item => item.type !== 'scatter')
      this.chartOptions.series?.push(...scatterEventPlot);
      this.chart = new Chart(this.chartOptions);
    }
    else{
      this.chartOptions.series  = this.chartOptions.series?.filter(item => item.type !== 'scatter');
      this.chart = new Chart(this.chartOptions);
    }
    this.emitSaveAll.emit(false);

    this.operationDates = removeDuplicate(this.operationDates);
    this.datePositions = {};
    this.setOperationDateCount()
  }

  private removingVitalSignFromForm(){
    const vitalSignData = this.vitalSignIpdFormArray.controls.item.at(this.dateIndex).controls.vital_sign_ipd_requests.at(this.timeIndex).getRawValue();

    // if(vitalSignData.id){
    //       this.vitalSignsWrapperService.deleteVitalSignIpd(vitalSignData.id).pipe(this.pickFirstOrUntil())
    //       .subscribe({
    //         next: ()=> {
    //           //  this.deleteEventFromForm();
    //            this.deleteVitalDataFromForm()
    //         },
    //         error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    //       })
    // }
    // else {
      this.deleteVitalDataFromForm();
    // }
  }



  private deleteVitalDataFromForm(){
    this.vitalSignIpdFormArray.controls.item.at(this.dateIndex).controls.vital_sign_ipd_requests.at(this.timeIndex).patchValue({
      temp : null,
      pr : null,
      rr : null,
      sp_o2 : null,
      systolic : null,
      diastolic : null,
      pain_scale : null,
    });
      const successMessage =this.translocoService.translate("vital_sign_deleted_successfully", {}, "ipd")
      this.utilityService.showSnackBarCloseLabel(successMessage);

    const vitalSignFormValues = this.vitalSignIpdFormArray.controls.item.value.map(_x => _x.vital_sign_ipd_requests);
    const pulseRate:any = [];
    const temperatureRate:any = [];
    vitalSignFormValues.forEach(item => {
      item?.map(vitalSing => {
        const localDate = this.getDayNumberOfTheDate(vitalSing.date ?? '');
        const xAxisPoint = Number(DayValueTypeEnum[localDate]) + Number(TimeValueTypeEnum[vitalSing.time ?? '02:00']);
        const pulseRatePlotPoint = [xAxisPoint , Number(vitalSing.pr) || null];
        const temperaturePlotPoint = [xAxisPoint , Number(vitalSing.temp) || null];
        pulseRate.push(pulseRatePlotPoint);
        temperatureRate.push(temperaturePlotPoint)
      })
    })
    const series:any = [{
      type: "line",
      yAxis: 0,
      id: 'temperature',
      data:  temperatureRate,
      color: '#3FC9FF',
      marker: {
        enabled: true,
        symbol: 'circle',
       radius: 7
      },
			connectNulls: true
    }, {
      type: "line",
      yAxis: 1,
      id: 'pulse',
      data: pulseRate,
      color: '#F57D71',
      marker: {
        enabled: true,
        symbol: 'circle',
       radius: 7
      },
			connectNulls: true
    },
    ]
    if (this.chartOptions.series) {
      const temperatureIndex =   this.chartOptions.series.findIndex(_x => _x.id === 'temperature');
      if(temperatureIndex >= 0){
        this.chartOptions.series.splice(temperatureIndex , 1);
      }

      const pulseIndex = this.chartOptions.series.findIndex(_x => _x.id === 'pulse');
      if(pulseIndex >= 0){
        this.chartOptions.series.splice(pulseIndex , 1);
      }
      this.chartOptions.series.push(...series)
    } else {
      this.chartOptions.series = series;
    }
    this.chart = new Chart(this.chartOptions);
    this.emitSaveAll.emit(false);

  }

  getDayNumberOfTheDate(date:string){
    let itemData:any;
    if(date){
      if(date?.split('T').length > 1){
        itemData = date?.split('T')[0]
      }else {
        itemData = parseDate(date , 'DD-MM-YYYY' , 'YYYY-MM-DD');
      }
    }
    else {
      itemData =  parseDate(date , 'DD-MM-YYYY' , 'YYYY-MM-DD');
    }
    return getDayOfTheWeek(itemData);
  }

  public triggerAction(dateIndex: number, timeIndex: number) {
    this.dateIndex = dateIndex;
    this.timeIndex = timeIndex;
  }

  public calculateDaysDifference(date:string): string | number{
    let itemData: string;
    if(date){
      if(date?.split('T').length > 1){
        itemData = date?.split('T')[0]
        itemData =  parseDate(itemData ,'YYYY-MM-DD', 'DD-MM-YYYY');
      }else {
        itemData = date;
      }
    }
    else {
      itemData =  date;
    }
    const isBeforeAppointment = isBeforeSameDay(itemData,this.appointmentData ?? '');

    const isFutureDate = isAfterSameDay(itemData, formatDate(getCurrentLocalDateTime() ?? '', 'DD-MM-YYYY'));
    if(isBeforeAppointment || isFutureDate){
      return '-'
    }
   return getDifferenceBetweenTwoDates(itemData, this.appointmentData?.split(' ')[0] ?? '' ,'day' ) + 1;
  }

  public setOperationDateCount() {
    this.availableDates.forEach(date => {
        const operationCount: Array<string> = []
       for (let OPdate of this.operationDates){
        let AVdate:string
        if(date){
          if(date?.split('T').length > 1){
            AVdate = date?.split('T')[0]
            AVdate =  parseDate(AVdate ,'YYYY-MM-DD', 'DD-MM-YYYY');
          }else {
            AVdate = date;
          }
        }
        else {
          AVdate =  date;
        }
      let eventDate
        if(eventDate){
          if(eventDate?.split('T').length > 1){
            eventDate =  parseDate(AVdate ,'YYYY-MM-DD', 'DD-MM-YYYY');
          }else {
            eventDate = date;
          }
        }
        else {
          eventDate =  date;
        }

      let operationDates;
        if(OPdate.split('T').length > 1){
          operationDates = parseDate(OPdate,'YYYY-MM-DD', 'DD-MM-YYYY');
        }
        else {
          operationDates = OPdate;
        }
        if(isBeforeSameDay(operationDates,date)){
          operationCount.push((getDifferenceBetweenTwoDates(operationDates, eventDate,'day' ) + 1).toString());
        }else if(operationDates ===date){
          operationCount.push('1')
        }
      }

      this.datePositions[date] = operationCount.toString();
    })
  }

  getOperationDateCount(date: string): string{
    let AVdate:string
    if(date){
      if(date?.split('T').length > 1){
        AVdate = date?.split('T')[0]
        AVdate =  parseDate(AVdate ,'YYYY-MM-DD', 'DD-MM-YYYY');
      }else {
        AVdate = date;
      }
    }
    else {
      AVdate =  date;
    }
    const isBeforeAppointment = isBeforeSameDay(AVdate,this.appointmentData ?? '');

    const isFutureDate = isAfterSameDay(AVdate, formatDate(getCurrentLocalDateTime() ?? '', 'DD-MM-YYYY'));
    if(isBeforeAppointment || isFutureDate){
      return '-';
    }
    return this.datePositions[AVdate]
  }


  private renderChart(): void {
		const self = this;
    this.chartOptions = {
      chart: {
        type: 'line',
				alignTicks: false,
      },
      title: {
        text: ''
      },
      credits: {
        enabled: false
      },
      legend: {
        enabled: false
      },
      xAxis: {
        labels: {
          style: {
            display: 'none'
          }
        },
        tickWidth: 0,
        plotLines: [
          { // Add plotLines configuration
            color: '#3FC9FF', // Color of the line
            width: 1, // Width of the line
            value: 0, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
            zIndex: 4 // Z-index to make sure it's above the grid lines
          },
          {
            color: '#3FC9FF',
            width: 1,
            value: 0.8671,
            zIndex: 4
          },
          {
            color: '#3FC9FF',
            width: 0.5,
            value: 1.7142,
            zIndex: 4
          },
          {
            color: '#3FC9FF',
            value: 2.5713,
            zIndex: 4
          },
          {
            color: '#3FC9FF',
            width: 1,
            value: 3.4284,
            zIndex: 4
          },
          {
            color: '#3FC9FF',
            width: 1,
            value: 4.2855,
            zIndex: 4
          },
          {
            color: '#3FC9FF',
            width: 1,
            value: 5.1426,
            zIndex: 4
          },
          {
            color: '#3FC9FF',
            width: 1,
            value: 6,
            zIndex: 4
          },
        ]
      },
      yAxis: [
				{
					title: {
						text: ""//Temp
					},
					labels: {
						style: {
							fontSize: "0.7em"
						},
						formatter: function () {
							let celsius: any = this.value;
							let fahrenheit = (celsius * 9) / 5 + 32;
							return celsius + "°C / " + fahrenheit + "F";
						},
					},
					lineWidth: 1,
					lineColor: "#3FC9FF",
					crosshair: {
						dashStyle: "ShortDot",
						color: "#000000"
					},
          tickInterval: 1,
					min: 35,
					max: 41,
				},
				{
					title: {
						text: ""// Pulse
					},
					labels: {
						style: {
							fontSize: "0.7em"
						},
					},
					gridLineWidth: 0,
					tickInterval: 10,
					min: 40,
          max: 160,
					lineWidth: 1,
					lineColor: "#F57D71",
					crosshair: {
						dashStyle: "ShortDot",
						color: "#000000"
					},
					margin: 10
				}
			],
      plotOptions: {
        series: {
          marker: {
            enabled: false
          },
          lineWidth: 2,
					point: {
						events: {
							click: (event) => {console.log({event});}
						}
					}
        },
        scatter: {
          marker: {
            enabled: true,
            symbol: 'circle',
           radius: 4
          },
          lineWidth: 0
        }
      },
      tooltip: {
        // enabled: true, // Disable tooltip
				borderWidth: 0,
				useHTML: true,
				className: "!w-[12rem] rounded",
				headerFormat: '',
				animation: false,
				shared: false,
				pointFormatter: function() {
					const userOptions: any = this.series.userOptions;

					return self.tooltipGenerator(userOptions, this.index);
				},
      },
      series: [
        {
        type: "line",
        yAxis: 0,
        id:'temperatureStatic',
        data: [97.7, 98.6, 95, null, 100.4, 98.6, 105],
        color: '#3FC9FF',
        lineWidth: 0,
        enableMouseTracking: false,

      }, {
        type: "line",
        yAxis: 1,
        id:'pulseStatic',
        data: [60, 70, 110, null, 80, 130, null],
        color: '#F57D71',
        lineWidth: 0,
        enableMouseTracking: false
      },
      ],
      responsive: {
        rules: [{
          condition: {
            maxWidth: 500
          },
          chartOptions: {
            yAxis: [{
              tickAmount: 2,
              title: {
                x: 15,
                reserveSpace: false
              }
            }, {
              tickAmount: 2,
              title: {
                x: 20,
                reserveSpace: false
              }
            }, {
              tickAmount: 2,
              title: {
                x: -20,
                reserveSpace: false
              }
            }, {
              tickAmount: 2,
              title: {
                x: -20,
                reserveSpace: false
              }
            }]
          }
        }]
      }
    };

    this.chart = new Chart(this.chartOptions);
  }
}

