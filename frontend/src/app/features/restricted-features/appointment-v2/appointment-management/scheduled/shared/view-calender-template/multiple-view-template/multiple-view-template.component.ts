import moment from "moment";

import { Component, Input, OnInit } from "@angular/core";

@Component({
	selector: "app-multiple-view-template",
	templateUrl: "./multiple-view-template.component.html",
	styleUrls: ["./multiple-view-template.component.scss"]
})
export class MultipleViewTemplateComponent implements OnInit {
	@Input() date: Date;
	days: string[];

	ngOnInit(): void {
		this.days = Array.from({ length: 7 }, (_, i) =>
			moment(this.date).startOf("week").add(i, "days").format("ddd, MMM D")
		);
	}
}
