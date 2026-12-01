import { tap } from "rxjs";
import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import * as echarts from "echarts";
import { HealthCareWrapperService } from "../../../services/wrapper/health-care-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CustomBaseComponent } from "src/app/features/restricted-features/setting/core/components/base/custom-base.component";
import { IButtonTab, IDashboard } from "../../../interfaces/http/IDashboard";
import { ButtonComponent } from "@ui/button/button.component";
import { DatepickerMonthYearComponent } from "../../datepicker-month-year/datepicker-month-year.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@Component({
	selector: "app-walk-chart",
	templateUrl: "./walk-chart.component.html",
	styleUrls: ["./walk-chart.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }],
	standalone: true,
	imports: [CommonModule, TranslocoModule, ButtonComponent, DatepickerMonthYearComponent, TextInfoComponent]
})
export class WalkChartComponent extends CustomBaseComponent {
	isLoading: boolean = false;

	buttonTab: IButtonTab[] = [
		{
			name: "ก้าวเดิน",
			value: "walk"
		},
		{
			name: "Healthy Score",
			value: "healthy-score"
		}
	];
	buttonTabValue: string | undefined;

	myChart: any = null;
	dateValue: string = "2024-01-01";

	walkDate: string[] = [];
	walkValue: number[] = [];

	constructor(private healthCareWrapperService: HealthCareWrapperService, private utilityService: UtilityService) {
		super();
	}

	ngOnInit() {
		this.myChart = echarts.init(document.getElementById("chartElem") as any);
		this.buttonTabValue = this.buttonTab[0].value;
		this.getChartData();
	}

	getChartData() {
		this.isLoading = true;
		this.unsubscribeSubscriptionList();
		if (this.buttonTabValue === "walk") {
			this.subscriptionList = this.healthCareWrapperService
				.getWalkMission(this.dateValue)
				.pipe(this.pickFirstOrUntil())
				.pipe(
					tap({
						finalize: () => (this.isLoading = false)
					})
				)
				.subscribe({
					next: response => {
						this.walkDate = response.items
							.map((i: IDashboard) => i.day.split("-"))
							.map((i: string[]) => {
								return `${i[1]}/${i[2]}`;
							});
						this.walkValue = response.items.map((i: IDashboard) => i.value);
						this.setChartOptions();
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		}

		if (this.buttonTabValue === "healthy-score") {
			this.subscriptionList = this.healthCareWrapperService
				.getHealthyScore(this.dateValue)
				.pipe(this.pickFirstOrUntil())
				.pipe(
					tap({
						finalize: () => (this.isLoading = false)
					})
				)
				.subscribe({
					next: response => {
						this.walkDate = response.items
							.map((i: IDashboard) => i.day.split("-"))
							.map((i: string[]) => {
								return `${i[1]}/${i[2]}`;
							});
						this.walkValue = response.items.map((i: IDashboard) => i.value);
						this.setChartOptions();
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		}
	}

	setChartOptions() {
		this.myChart.setOption({
			xAxis: {
				type: "category",
				data: this.walkDate,
				boundaryGap: true
			},
			yAxis: {
				type: "value"
			},
			series: [
				{
					data: this.walkValue,
					type: "line",
					smooth: true,
					showSymbol: false,
					lineStyle: {
						normal: {
							color: "#45B0FC",
							width: 3,
							type: "dashed"
						}
					}
				}
			],
			tooltip: {
				trigger: "axis"
			},
      grid: {
        right: '1%',
      }
		});
	}

	handleButtonTab(value: string | undefined) {
		this.buttonTabValue = value;
		this.getChartData();
	}

	getDatePayload(payload: string) {
		this.dateValue = payload;
		this.getChartData();
	}
}
