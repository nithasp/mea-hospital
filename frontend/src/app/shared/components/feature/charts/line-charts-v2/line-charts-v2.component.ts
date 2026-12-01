import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges } from "@angular/core";
import { NgxChartsModule, ScaleType } from "@swimlane/ngx-charts";

@Component({
	selector: "app-line-charts-v2",
	templateUrl: "./line-charts-v2.component.html",
	styleUrls: ["./line-charts-v2.component.scss"],
	standalone: true,
	imports: [CommonModule, NgxChartsModule],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class LineChartsV2Component implements OnChanges {
	@Input() chartData: any[];
	@Input() view: [number, number] = [700, 300]; // Default size
	@Input() gradient: boolean = false;
	@Input() showXAxis: boolean = true;
	@Input() showYAxis: boolean = true;
	@Input() showLegend: boolean = false;
	@Input() showXAxisLabel: boolean = true;
	@Input() xAxisLabel: string = "";
	@Input() showYAxisLabel: boolean = true;
	@Input() yAxisLabel: string = "";
	@Input() colorScheme = {
		name: "customScheme",
		selectable: true,
		group: ScaleType.Ordinal,
		domain: ["#5AA454", "#A10A28", "#C7B42C", "#AAAAAA"]
	};

	constructor() {}

	ngOnChanges(changes: SimpleChanges): void {
		console.log("Changes detected:", changes);
	}
}
