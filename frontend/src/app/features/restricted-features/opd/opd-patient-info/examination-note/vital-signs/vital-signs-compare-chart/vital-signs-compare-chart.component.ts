import { EChartsOption } from "echarts";

import {
	Component,
	EventEmitter,
	Input,
	Output,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormControl } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { OPDVitalChartDateRangeEnum, VitalChartParametersEnum } from "@shared/enums/visit-vitals.enum";
import {
	formatLocalDateTime,
	getCurrentDateTime,
	getEndOfMonth,
	getStartOfMonth,
	isAfter,
	isBefore,
	subtractDuration
} from "@shared/functions/date.functions";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { VitalsViewModel } from "@shared/models/view/examination-note.view";
import { ExaminationNoteWrapperService } from "@shared/services/local-services/wrapper/examination-note-wrapper.service";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { BaseComponent } from "@shared/components/base/base.component";
import { IVitalSignComparisionFilter } from "@shared/models/interfaces/filters/IVitalSignFilters";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { finalize } from "rxjs";

@Component({
	selector: 'app-vital-signs-compare-chart',
	templateUrl: './vital-signs-compare-chart.component.html',
	styleUrl: './vital-signs-compare-chart.component.scss'
})
export class VitalSignsCompareChartComponent extends BaseComponent {
	@Input() visitDetail: VisitViewModel;
	@Output() hideComparisonChart: EventEmitter<boolean> = new EventEmitter<boolean>();

	@ViewChild("dateTemplate") dateTemplate!: TemplateRef<any>;
	@ViewChild("bpTemplate") bpTemplate!: TemplateRef<any>;
	@ViewChild("mapTemplate") mapTemplate!: TemplateRef<any>;

	public vitalBasicData: VitalsViewModel[] = [];
	inputMonthControl = new FormControl<string>(getCurrentDateTime());
	vitalSignParametersControl = new FormControl<string>(VitalChartParametersEnum.pulseRate);

	chartOption: EChartsOption = {};
	selectedDateRange: string | number;
	opdChartDateRangeEnum = OPDVitalChartDateRangeEnum;
	public pageConfig: IVitalSignComparisionFilter = {
		startDate: getStartOfMonth(getCurrentDateTime()),
		endDate: getEndOfMonth(getCurrentDateTime()),
		vitalSignType: VitalChartParametersEnum.pulseRate
	};
	public isLoading: boolean = true;
	public isChartLoaded: boolean = false;

	constructor(
		private translocoService: TranslocoService,
		private _examinationNoteWrapperService: ExaminationNoteWrapperService
	) {
		super();
	}

	vitalSignParameters: Array<AutoCompleteOption<{ unit: string }>> = [
		{
			id: VitalChartParametersEnum.pulseRate,
			value: this.translocoService.translate("Pulse Rate", {}, "opd"),
			data: {
				unit: "bpm"
			}
		},
		{
			id: VitalChartParametersEnum.map,
			value: this.translocoService.translate("MAP", {}, "opd"),
			data: {
				unit: "mm Hg"
			}
		},
		{
			id: VitalChartParametersEnum.respiratoryRate,
			value: this.translocoService.translate("RR", {}, "opd"),
			data: {
				unit: "/min"
			}
		},
		{
			id: VitalChartParametersEnum.o2Sat,
			value: this.translocoService.translate("O2 Sat", {}, "opd"),
			data: {
				unit: "%"
			}
		},
		{
			id: VitalChartParametersEnum.temperature,
			value: this.translocoService.translate("Temperature", {}, "opd"),
			data: {
				unit: "°c"
			}
		},
		{
			id: VitalChartParametersEnum.bp,
			value: this.translocoService.translate("BP (Systolic / Diastolic)", {}, "opd"),
			data: {
				unit: "mm Hg"
			}
		},
		{
			id: VitalChartParametersEnum.weight,
			value: this.translocoService.translate("weight", {}, "opd"),
			data: {
				unit: "kg"
			}
		}
	];

	ngOnInit() {
		this.getVitalSigns();
	}

	onHideComparison() {
		this.hideComparisonChart.emit();
	}

	handleSelectionChange(event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.pageConfig.vitalSignType = this.vitalSignParametersControl.value as string;
		this.getVitalSigns();
	}

	private initializeChartOption() {
		if (this.vitalSignParametersControl.value === VitalChartParametersEnum.bp) {
			this.initializeBPChartOption();
			return;
		}
		this.initializeVitalSignChartOption();
	}

	initializeBPChartOption() {
		this.chartOption = {
			xAxis: {
				type: "category",
				data: this.vitalBasicData.map(
					item => `${item.recorded_date} ${item.recorded_time}`
				),
				axisLine: {
					lineStyle: {
						color: "#D9D9D9"
					}
				},
				axisLabel: {
					color: "#555556"
				}
			},
			tooltip: {
				trigger: "axis",
				borderWidth: 0,
				backgroundColor: "rgba(32,27,28,0.8)",
				padding: [6, 8],
				textStyle: {
					color: "#fff",
					fontSize: 12,
					fontFamily: "IBM Plex Sans Thai"
				},
				formatter: (params: any) => {
					return this.getSystolicDiastolicTooltip(params);
				}
			},
			dataZoom: [
				{
					type: "inside",
					start: 0,
					end: 20,
					zoomOnMouseWheel: false,
					moveOnMouseWheel: false
				},
				{
					start: 0,
					end: 20,
					height: 20,
					bottom: 10,
					zoomOnMouseWheel: false,
					moveOnMouseWheel: false
				}
			],
			legend: {
				data: ["Systolic", "Diastolic"],
				bottom: 32,
				icon: "circle",
				textStyle: {
					fontSize: 12,
					fontFamily: "IBM Plex Sans Thai",
					color: "#555556"
				}
			},
			grid: {
				top: "12%",
				left: "0%",
				right: "0%",
				bottom: "16%",
				containLabel: true
			},
			yAxis: {
				type: "value",
				axisLabel: {
					color: "#555556"
				},
				nameTextStyle: {
					align: "center"
				},
				name: this.vitalSignParameters.find(item => item.id === this.vitalSignParametersControl.value)?.data
					?.unit as string
			},
			series: [
				{
					name: this.translocoService.translate("Systolic", {}, "opd"),
					type: "line",
					color: "#00A8FF",
					symbol: "circle",
					symbolSize: 12,
					data: this.vitalBasicData.map(item => item.bp_systolic)
				},
				{
					name: this.translocoService.translate("Diastolic", {}, "opd"),
					type: "line",
					color: "#13C2C2",
					symbol: "circle",
					symbolSize: 12,
					data: this.vitalBasicData.map(item => item.bp_diastolic)
				}
			]
		};
	}

	initializeVitalSignChartOption() {
		this.chartOption = {
			xAxis: {
				type: "category",
				data: this.vitalBasicData.map(
					item => `${item.recorded_date} ${item.recorded_time}`
				),
				axisLine: {
					lineStyle: {
						color: "#D9D9D9"
					}
				},
				axisLabel: {
					color: "#555556"
				}
			},
			dataZoom: [
				{
					type: "inside",
					start: 0,
					end: 20,
					zoomOnMouseWheel: false,
					moveOnMouseWheel: false
				},
				{
					start: 0,
					end: 20,
					height: 20,
					bottom: 10,
					zoomOnMouseWheel: false,
					moveOnMouseWheel: false
				}
			],
			tooltip: {
				trigger: "item",
				borderWidth: 0,
				backgroundColor: "rgba(32,27,28,0.8)",
				padding: [6, 8],
				textStyle: {
					color: "#fff",
					fontSize: 12,
					fontFamily: "IBM Plex Sans Thai"
				},
				formatter: function (params) {
					return `${
						"value" in params
							? `<div class="flex items-center gap-1 py-0.5 px-1.5"><div><span style="background-color: ${
									params.color
							  };" class='h-1.5 w-1.5 inline-block rounded-full'></span></div><div>#${params.dataIndex + 1}  ${
									params.name
							  }</div></div><div class="py-0.5 px-1.5">${params.seriesName} : ${params.value}</div>`
							: ""
					}`;
				}
			},
			legend: {
				bottom: 32,
				icon: "circle",
				textStyle: {
					fontSize: 12,
					fontFamily: "IBM Plex Sans Thai",
					color: "#555556"
				},
				formatter: function (params) {
					return params;
				}
			},
			grid: {
				top: "12%",
				left: "0%",
				right: "0%",
				bottom: "16%",
				containLabel: true
			},
			yAxis: {
				type: "value",
				axisLabel: {
					color: "#555556"
				},
				nameTextStyle: {
					align: "center"
				},
				name: this.vitalSignParameters.find(item => item.id === this.vitalSignParametersControl.value)?.data
					?.unit as string
			},
			series: [
				{
					name: this.vitalSignParameters.find(item => item.id === this.vitalSignParametersControl.value)
						?.value as string,
					data: this.getChartSeriesData(),
					type: "line",
					color: "#00A8FF",
					symbol: "circle",
					symbolSize: 12
				}
			]
		};
	}

	private getChartSeriesDataForDuration(startDate: string, endDate: string) {
		const dateRangeData: string[] = [];
		this.vitalBasicData.forEach(item => {
			if (isBefore(item.dateTime as string, startDate) && isAfter(item.dateTime as string, endDate)) {
				dateRangeData.push(item.dateTime as string);
			}
		});
		return dateRangeData;
	}

	private getChartSeriesData(): number[] {
		let parameter: keyof VitalsViewModel = this.vitalSignParametersControl.value as keyof VitalsViewModel;
		return this.vitalBasicData.filter(item => item.hasOwnProperty(parameter) && item[parameter] !== null).map(item => item[parameter as keyof VitalsViewModel] as number);


	}

	onAllSelected() {
		this.selectedDateRange = OPDVitalChartDateRangeEnum.ALL;
		delete this.pageConfig.startDate;
		delete this.pageConfig.endDate;
		this.getVitalSigns();
		// this.initializeVitalSignChartOption();
	}

	onDateChanged(dateRange: number) {
		this.selectedDateRange = dateRange;
		this.inputMonthControl.enable();
		let duration = this.getDateRangeDuration(dateRange);
		this.pageConfig.startDate = duration.startDate;
		this.pageConfig.endDate = duration.endDate;
		this.getVitalSigns();
		// this.updateChartWithDateRange(duration);
	}

	updateChartWithDateRange(duration: { startDate: string; endDate: string }) {
		this.chartOption = {
			...this.chartOption,
			xAxis: {
				...this.chartOption.xAxis,
				type: "category",
				data: this.getChartSeriesDataForDuration(duration.startDate, duration.endDate)
			}
		};
	}

	getDateRangeDuration(dateRange: number): { startDate: string; endDate: string } {
		return {
			startDate: subtractDuration(getCurrentDateTime(), dateRange, "month").format(),
			endDate: getCurrentDateTime(),
		};
	}

	onMonthSelected(date: string) {
    this.selectedDateRange = '';
		this.updateChartWithDateRange({ startDate: date, endDate: getEndOfMonth(date) });
		this.pageConfig.startDate = date;
		this.pageConfig.endDate = getEndOfMonth(date);
		this.getVitalSigns();
	}

	public getVitalSigns() {
		this.isLoading = true;
		this.unsubscribeSubscriptionList();

    const pageConfig: IVitalSignComparisionFilter = {
      ...this.pageConfig,
    }

    if(this.selectedDateRange !== OPDVitalChartDateRangeEnum.ALL){
      this.pageConfig.startDate =  formatLocalDateTime(this.pageConfig.startDate as string, DATE_PAYLOAD_FORMAT);
      this.pageConfig.endDate = formatLocalDateTime(this.pageConfig.endDate as string, DATE_PAYLOAD_FORMAT);
    }


		this.subscriptionList = this._examinationNoteWrapperService
			.getOpdVitalSignByDate(this.visitDetail.patientIdUlid, pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false, this.isChartLoaded = true))
			)
			.subscribe({
				next: res => {
					this.vitalBasicData = res?.data ?? [];
					this.initializeChartOption();
				},
				error: err => {

				}
			})

	}

	private getSystolicDiastolicTooltip(params: any): string {
		let systolic = params[0];
		let diastolic = params[1];
		return params.length > 1
			? `<div class="py-0.5 px-1.5">${
					systolic?.name
			  }</div><div class="flex items-center gap-1 py-0.5 px-1.5"><div><span style="background-color: ${
					systolic?.color
			  };" class='h-1.5 w-1.5 inline-block rounded-full'></span></div><div>${systolic?.seriesName} : ${
					systolic?.value || ""
			  }</div></div><div class="flex items-center gap-1 py-0.5 px-1.5"><div><span style="background-color: ${
					diastolic?.color
			  };" class='h-1.5 w-1.5 inline-block rounded-full'></span></div><div>${diastolic?.seriesName} : ${
					diastolic?.value || ""
			  }</div></div>`
			: `<div class="py-0.5 px-1.5">${
					systolic?.name
			  }</div><div class="flex items-center gap-1 py-0.5 px-1.5"><div><span style="background-color: ${
					systolic?.color
			  };" class='h-1.5 w-1.5 inline-block rounded-full'></span></div><div>${systolic?.seriesName} : ${
					systolic?.value || ""
			  }</div></div>`;
	}
}
