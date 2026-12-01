import moment from "moment";

import { Component, Input, OnInit } from "@angular/core";

@Component({
	selector: "app-weeks-view-template",
	templateUrl: "./weeks-view-template.component.html",
	styleUrls: ["./weeks-view-template.component.scss"]
})
export class WeeksViewTemplateComponent implements OnInit {
	@Input() date: Date;
	days: string[];

	ngOnInit(): void {
		this.days = Array.from({ length: 7 }, (_, i) =>
			moment(this.date).startOf("week").add(i, "days").format("ddd, MMM D")
		);
	}
}
