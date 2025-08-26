import { EChartsOption } from "echarts";

import { AfterViewInit, Component, Inject } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { deepClone, formatLocalDateTime, setValuetoObject } from "@shared/functions";
import { IToggleGroup } from "@ui/button-toggle/button-toggle.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-lab-report-comparision-chart",
	templateUrl: "./lab-report-comparision-chart.component.html",
	styleUrl: "./lab-report-comparision-chart.component.scss"
})
export class LabReportComparisionChartComponent extends BaseComponent implements AfterViewInit {
	public isLoading: boolean = false;
	public chartOption: EChartsOption = {};
	public labItems: AutoCompleteOption<null>[] = [];
	public selectedLabItemControl: FormControl<string | null> = new FormControl<string | null>(null);
	public resultLength: IToggleGroup[] = [
		{ id: 5, value: "5", checked: true },
		{ id: 10, value: "10" },
		{ id: 20, value: "20" }
	];
	public selectedResultLength: number = 5;

	constructor(@Inject(MAT_DIALOG_DATA) public data: { lineChartData: any; labItemName: string }) {
		super();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.transformChartData();
		}, TABLE_LOAD_DELAY);
	}

	transformChartData() {
		const slicedData = this.data.lineChartData.slice(0, this.selectedResultLength);

		this.labItems = this.data.lineChartData[0].results.map((_x: any) => ({
			id: _x.item_id,
			value: `${_x.item_name}${_x.unit ? ` (${_x.unit ?? ""})` : ``}`
		}));

		if (this.labItems.length) this.selectedLabItemControl.setValue(this.labItems[0].id);

		const name = slicedData[0].results[0].item_name;
		const unit = slicedData[0].results[0].unit;

		const firstItemName = `${name}${unit ? ` (${unit ?? ""})` : ``}`;

		this.chartOption = {
			xAxis: {
				type: "category",
				data: slicedData.map((item: any) => formatLocalDateTime(item.reported_at, DATETIME_DISPLAY_FORMAT)),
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
				name: firstItemName
			},
			series: [
				{
					name: firstItemName,
					data: slicedData.map((_row: any) => {
						return Number(_row.results[0].value);
					}),
					type: "line",
					color: "#00A8FF",
					symbol: "circle",
					symbolSize: 12
				}
			]
		};
	}

	public labItemChanged(event: AutoCompleteOption<null>) {
		this.isLoading = true;
		const updatedChartData = deepClone(this.chartOption);
		const slicedData = this.data.lineChartData.slice(0, this.selectedResultLength);

		const selectedItemName = this.labItems.find(_x => _x.id === event.id)?.value;

		setValuetoObject(updatedChartData, "yAxis.name", selectedItemName);
		setValuetoObject(updatedChartData, "series[0].name", selectedItemName);
		setValuetoObject(
			updatedChartData,
			"series[0].data",
			slicedData.map((_row: any) => {
				return Number(_row.results.find((_x: any) => _x.item_id === event.id).value);
			})
		);

		this.chartOption = updatedChartData;

		this.isLoading = false;
	}

	public resultLengthChanged(event: string) {
		if (!event) return;
		this.isLoading = true;
		this.selectedResultLength = Number(event);
		const updatedChartData = deepClone(this.chartOption);
		const slicedData = this.data.lineChartData.slice(0, this.selectedResultLength);

		setValuetoObject(
			updatedChartData,
			"xAxis.data",
			slicedData.map((item: any) => formatLocalDateTime(item.reported_at, DATETIME_DISPLAY_FORMAT))
		);

		setValuetoObject(
			updatedChartData,
			"series[0].data",
			slicedData.map((_row: any) => {
				return Number(_row.results.find((_x: any) => _x.item_id === this.selectedLabItemControl.value).value);
			})
		);

		this.chartOption = updatedChartData;

		this.isLoading = false;
	}
}
