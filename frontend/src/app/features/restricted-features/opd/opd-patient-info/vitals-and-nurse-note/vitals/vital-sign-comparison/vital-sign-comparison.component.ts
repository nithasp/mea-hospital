import { of } from "rxjs";
import { EChartsOption } from "echarts";

import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OPDVitalChartDateRangeEnum, VitalChartParametersEnum } from "@shared/enums/visit-vitals.enum";
import {
	formatLocalDateTime,
	getCurrentDateTime,
	getEndOfMonth,
	isAfter,
	isBefore,
	subtractDuration
} from "@shared/functions/date.functions";
import { calculateMAP, toFixed } from "@shared/functions/utility.functions";
import { VitalBasicFormDataModel, VitalsFormDataModel } from "@shared/models/forms/visit-vitals.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-vital-sign-comparison",
	templateUrl: "./vital-sign-comparison.component.html",
	styleUrls: ["./vital-sign-comparison.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class VitalSignComparisonComponent implements AfterViewInit, OnInit, OnChanges {
	@Input() vitalBasicData: VitalBasicFormDataModel[] = [];
	@Output() hideComparisonChart: EventEmitter<boolean> = new EventEmitter<boolean>();

	@ViewChild("dateTemplate") dateTemplate!: TemplateRef<any>;
	@ViewChild("bpTemplate") bpTemplate!: TemplateRef<any>;
	@ViewChild("mapTemplate") mapTemplate!: TemplateRef<any>;

	viewMode: "chart" | "table" = "table";
	inputMonthControl = new FormControl<string>(getCurrentDateTime());
	columns: ITableColumn<VitalBasicFormDataModel>[] = [];
	vitalSignParametersControl = new FormControl<string>(VitalChartParametersEnum.pulseRate);

	chartOption: EChartsOption = {};
	selectedDateRange: string | number;
	opdChartDateRangeEnum = OPDVitalChartDateRangeEnum;

	constructor(private translocoService: TranslocoService) {}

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
			id: VitalChartParametersEnum.bmi,
			value: this.translocoService.translate("BMI", {}, "opd"),
			data: {
				unit: ""
			}
		},
		{
			id: VitalChartParametersEnum.bp,
			value: this.translocoService.translate("BP (Systolic / Diastolic)", {}, "opd"),
			data: {
				unit: "mm Hg"
			}
		}
	];

	ngOnInit() {
		this.initializeChartOption();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["vitalBasicData"] && !changes["vitalBasicData"].firstChange) {
			this.initializeChartOption();
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	onHideComparison() {
		this.hideComparisonChart.emit();
	}

	handleSelectionChange(event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.initializeChartOption();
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
					item => formatLocalDateTime(item.dateTime as string, "DD/MM/YYYY HH:mm") as string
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
					data: this.vitalBasicData.map(item => item.vitals.systolic.value as number)
				},
				{
					name: this.translocoService.translate("Diastolic", {}, "opd"),
					type: "line",
					color: "#13C2C2",
					symbol: "circle",
					symbolSize: 12,
					data: this.vitalBasicData.map(item => item.vitals.diastolic.value as number)
				}
			]
		};
	}

	initializeVitalSignChartOption() {
		this.chartOption = {
			xAxis: {
				type: "category",
				data: this.vitalBasicData.map(
					item => formatLocalDateTime(item.dateTime as string, "DD/MM/YYYY HH:mm") as string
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

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Date &Time"),
				valueFieldPath: null,
				cellTemplate: this.dateTemplate,
				fieldId: "date",
				width: "28%"
			},
			{
				columnLabel: of("BP (mm Hg)"),
				valueFieldPath: null,
				cellTemplate: this.bpTemplate,
				fieldId: "bp",
				width: "12%"
			},
			{
				columnLabel: of("MAP"),
				valueFieldPath: null,
				cellTemplate: this.mapTemplate,
				fieldId: "map",
				width: "12%"
			},
			{
				multiColumnLabel: of(["Temp(°c)"]),
				valueFieldPath: ["vitals", "temperature", "value"],
				fieldId: "temp",
				width: "12%"
			},
			{
				multiColumnLabel: of(["PR(bpm)"]),
				valueFieldPath: ["vitals", "pulseRate", "value"],
				fieldId: "pr",
				width: "12%"
			},
			{
				multiColumnLabel: of(["RR/min"]),
				valueFieldPath: ["vitals", "respiratoryRate", "value"],
				fieldId: "rr",
				width: "12%"
			},
			{
				multiColumnLabel: of(["O2Sat(%)"]),
				valueFieldPath: ["vitals", "o2Sat", "value"],
				fieldId: "oSet",
				width: "12%"
			}
		];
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
		let parameter: keyof VitalsFormDataModel = this.vitalSignParametersControl.value as keyof VitalsFormDataModel;
		if (this.vitalSignParametersControl.value === VitalChartParametersEnum.map) {
			return this.vitalBasicData.map(item => {
				const systolic = item.vitals?.systolic?.value ? Number(item.vitals.systolic.value) : 0;
				const diastolic = item.vitals?.diastolic?.value ? Number(item.vitals.diastolic.value) : 0;
				return +toFixed(calculateMAP(systolic, diastolic), 2);
			});
		} else if (this.vitalSignParametersControl.value === VitalChartParametersEnum.bmi) {
			// TODO: Need to get bmi data from parent component
			return [];
		}
		return this.vitalBasicData.map(item => item.vitals[parameter].value as number);
	}

	onAllSelected() {
		this.selectedDateRange = OPDVitalChartDateRangeEnum.ALL;
		this.initializeVitalSignChartOption();
	}

	onDateChanged(dateRange: number) {
		this.selectedDateRange = dateRange;
		this.inputMonthControl.enable();
		let duration = this.getDateRangeDuration(dateRange);
		this.updateChartWithDateRange(duration);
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
			startDate: getCurrentDateTime(),
			endDate: subtractDuration(getCurrentDateTime(), dateRange, "month").format()
		};
	}

	onMonthSelected(date: string) {
		this.updateChartWithDateRange({ startDate: date, endDate: getEndOfMonth(date) });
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
