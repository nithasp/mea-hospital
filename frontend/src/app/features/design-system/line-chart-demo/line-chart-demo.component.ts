import { Chart, ChartModule } from "angular-highcharts";

import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { LineChartComponent } from "@shared/components/feature/charts/line-chart/line-chart.component";

import { LineChartsV2Component } from "../../../shared/components/feature/charts/line-charts-v2/line-charts-v2.component";
import { BlockInfoComponent } from "../../../ui/blocks/block-info/block-info.component";
import { TableRowsComponent } from "../../../ui/tables/table-rows/table-rows.component";

@Component({
	selector: "app-line-chart-demo",
	templateUrl: "./line-chart-demo.component.html",
	styleUrls: ["./line-chart-demo.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		ChartModule,
		LineChartComponent,
		LineChartsV2Component,
		BlockInfoComponent,
		TableRowsComponent
	]
})
export class LineChartDemoComponent implements OnInit {
	public chart: Chart;

	lineChartData: any[] = [
		{
			name: "Hymotocrit (Sysmex)",
			series: [
				{
					name: "01/05",
					value: 42
				},
				{
					name: "06/05",
					value: 44
				},
				{
					name: "08/05",
					value: 45
				},
				{
					name: "12/06",
					value: 56
				}
			]
		}
	];

	tableData: {
		header: { content: string; colSpan?: number; rowSpan?: number };
		data: { content: string; type?: string; colSpan?: number; rowSpan?: number }[];
	}[] = [
		{
			header: { content: "Respiratory Rate", colSpan: 2, rowSpan: 1 },
			data: Array.from({ length: 30 }, (_, i) => ({ content: (i + 1).toString() }))
		},
		{
			header: { content: "SpO2", colSpan: 2, rowSpan: 1 },
			data: Array.from({ length: 30 }, (_, i) => ({ content: (i + 1).toString() }))
		},
		{
			header: { content: "BP", colSpan: 1, rowSpan: 2 },
			data: [{ content: "Systolic", type: "header" }, { content: "1" }, { content: "2" }, { content: "3" }]
		},
		{
			header: { content: "Diastolic", colSpan: 1, rowSpan: 1 }, // Empty header cell to align with "BP" rowspan
			data: Array.from({ length: 30 }, (_, i) => ({ content: (i + 1).toString() }))
		},
		{
			header: { content: "Pain Scale", colSpan: 2, rowSpan: 1 },
			data: Array.from({ length: 30 }, (_, i) => ({ content: (i + 1).toString() }))
		}
	];

	tableData2: {
		header: { content: string; colSpan?: number; rowSpan?: number };
		data: { content: string; type?: string; colSpan?: number; rowSpan?: number }[];
	}[] = [
		{
			header: { content: "Urine" },
			data: Array.from({ length: 10 }, (_, i) => ({ content: "Normal" }))
		},
		{
			header: { content: "Stool" },
			data: Array.from({ length: 10 }, (_, i) => ({ content: "Normal" }))
		},
		{
			header: { content: "Diet." },
			data: Array.from({ length: 5 }, (_, i) => ({ content: "Normal", colSpan: 2 }))
		},
		{
			header: { content: "Wt.(kg)" },
			data: Array.from({ length: 10 }, (_, i) => ({ content: "52" }))
		},
		{
			header: { content: "Ht.(cm)" },
			data: Array.from({ length: 10 }, (_, i) => ({ content: "168" }))
		},
		{
			header: { content: "BMI" },
			data: Array.from({ length: 10 }, (_, i) => ({ content: "Auto-cal", type: "header" }))
		},
		{
			header: { content: "BSA" },
			data: Array.from({ length: 10 }, (_, i) => ({ content: "Auto-cal", type: "header" }))
		}
	];

	xAxisLabel: string = "";
	yAxisLabel: string = "";

	ngOnInit(): void {
		this.renderChart();
	}

	constructor() {
		this.setAxisLabels();
	}

	generateSequence = (start: any, end: number) => {
		const sequence = [];
		for (let i = start; i <= end; i++) {
			sequence.push({ content: i.toString() });
		}
		return sequence;
	};

	setAxisLabels(): void {
		const legendNames = this.lineChartData.map(serie => serie.name);
		this.xAxisLabel = legendNames.join(", ");
	}

	renderChart(): void {
		const chartOptions: Highcharts.Options = {
			chart: {
				type: "line"
			},
			title: {
				text: ""
			},
			credits: {
				enabled: false // Hide Highcharts credits
			},
			legend: {
				enabled: false // Hide the legend
			},
			xAxis: {
				labels: {
					style: {
						display: "none" // Hide x-axis labels
					}
				},
				tickWidth: 0,
				plotLines: [
					{
						// Add plotLines configuration
						color: "#3FC9FF", // Color of the line
						width: 0.5, // Width of the line
						value: 0, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
						zIndex: 4 // Z-index to make sure it's above the grid lines
					},
					{
						// Add plotLines configuration
						color: "#3FC9FF", // Color of the line
						width: 0.5, // Width of the line
						value: 0.8571, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
						zIndex: 4 // Z-index to make sure it's above the grid lines
					},
					{
						// Add plotLines configuration
						color: "#3FC9FF", // Color of the line
						width: 0.5, // Width of the line
						value: 1.7142, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
						zIndex: 4 // Z-index to make sure it's above the grid lines
					},
					{
						// Add plotLines configuration
						color: "#3FC9FF", // Color of the line
						width: 0.5, // Width of the line
						value: 2.5713, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
						zIndex: 4 // Z-index to make sure it's above the grid lines
					},
					{
						// Add plotLines configuration
						color: "#3FC9FF", // Color of the line
						width: 0.5, // Width of the line
						value: 3.4284, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
						zIndex: 4 // Z-index to make sure it's above the grid lines
					},
					{
						// Add plotLines configuration
						color: "#3FC9FF", // Color of the line
						width: 0.5, // Width of the line
						value: 4.2855, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
						zIndex: 4 // Z-index to make sure it's above the grid lines
					},
					{
						// Add plotLines configuration
						color: "#3FC9FF", // Color of the line
						width: 0.5, // Width of the line
						value: 5.1426, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
						zIndex: 4 // Z-index to make sure it's above the grid lines
					},
					{
						// Add plotLines configuration
						color: "#3FC9FF", // Color of the line
						width: 0.5, // Width of the line
						value: 6, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
						zIndex: 4 // Z-index to make sure it's above the grid lines
					}
				]
			},
			yAxis: [
				{
					title: {
						text: "Temp"
					},
					categories: [
						"95",
						"95.9",
						"96.8",
						"97.7",
						"98.6",
						"99.5",
						"100.4",
						"101.3",
						"102.2",
						"103.1",
						"104",
						"104.9",
						"105.8"
					]
				},
				{
					title: {
						text: "Pulse"
					},
					categories: ["40", "50", "60", "70", "80", "90", "100", "110", "120", "130", "140", "150", "160"],
					gridLineWidth: 0
				}
			],
			plotOptions: {
				series: {
					marker: {
						enabled: false
					},
					lineWidth: 2
				},
				scatter: {
					marker: {
						enabled: true, // Enable markers for scatter series
						symbol: "circle", // You can change the symbol if needed
						radius: 4 // Adjust the radius of the marker
					},
					lineWidth: 0 // Hide the lines between scatter points
				}
			},
			series: [
				{
					type: "line",
					yAxis: 0,
					data: [97.7, 98.6, 95, 103.1, 100.4, 98.6, 101.3],
					color: "blue"
				},
				{
					type: "line",
					yAxis: 1,
					data: [60, 70, 110, 90, 80, 130, 140],
					color: "red"
				},
				{
					type: "scatter",
					yAxis: 0, // Set yAxis to 0 to use the same y-axis as other series
					data: [
						[2, 90],
						[4, 90]
					],
					color: "red",
					marker: {
						symbol: "url(http://localhost:4200/assets/images/dummy-patient-info.png)",
						height: 100,
						width: 100
					}
				}
			],
			responsive: {
				rules: [
					{
						condition: {
							maxWidth: 500
						},
						chartOptions: {
							yAxis: [
								{
									tickAmount: 2,
									title: {
										x: 15,
										reserveSpace: false
									}
								},
								{
									tickAmount: 2,
									title: {
										x: 20,
										reserveSpace: false
									}
								},
								{
									tickAmount: 2,
									title: {
										x: -20,
										reserveSpace: false
									}
								},
								{
									tickAmount: 2,
									title: {
										x: -20,
										reserveSpace: false
									}
								}
							]
						}
					}
				]
			}
		};

		this.chart = new Chart(chartOptions);
	}
}
