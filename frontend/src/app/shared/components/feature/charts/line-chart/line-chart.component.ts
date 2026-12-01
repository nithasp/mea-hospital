import { EChartsOption } from "echarts";
import { LineChart } from "echarts/charts";
import { DataZoomComponent } from "echarts/components";
import * as echarts from "echarts/core";

import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	ElementRef,
	Input,
	OnChanges,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { echartConfig } from "@shared/constants/chart";

echarts.use([...echartConfig, LineChart, DataZoomComponent]);

@Component({
	selector: "app-line-chart",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./line-chart.component.html",
	styleUrls: ["./line-chart.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class LineChartComponent implements AfterViewInit, OnChanges {
	@ViewChild("lineChart", { static: false }) lineChart: ElementRef;
	@Input() chartOption: EChartsOption;
	@Input() isLoading: boolean = false;
	@Input() classRoot: string = "";

	private myChart: any = null;

	constructor(private cd: ChangeDetectorRef) {}

	ngAfterViewInit() {
		this.myChart = echarts.init(this.lineChart?.nativeElement);
		if (this.chartOption) this.myChart?.setOption(this.chartOption);
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes && changes["chartOption"]?.currentValue && !changes["chartOption"].isFirstChange()) {
			// this.chartOption = deepClone(this.chartOption);
			this.myChart?.setOption(this.chartOption, true);
			this.cd.detectChanges();
		}

		if(changes && changes["isLoading"]) {
			if (this.myChart) {
				if(this.isLoading) this.myChart?.showLoading();
				else this.myChart?.hideLoading();
			}
		}
	}
}
