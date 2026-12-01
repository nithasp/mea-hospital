import moment from "moment";

import { ChangeDetectionStrategy, Component, Input, OnInit } from "@angular/core";

@Component({
	selector: "app-days-view-template",
	templateUrl: "./days-view-template.component.html",
	styleUrls: ["./days-view-template.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class DaysViewTemplateComponent implements OnInit {
	@Input() date: Date;

	hours: string[];
	ngOnInit(): void {
		this.hours = Array.from({ length: 24 }, (_, i) => moment({ hour: i }).format("HH:mm"));
	}
}
