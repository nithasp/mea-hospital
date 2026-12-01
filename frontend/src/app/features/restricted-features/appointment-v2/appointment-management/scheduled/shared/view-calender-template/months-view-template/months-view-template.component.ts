import moment from "moment";

import { Component, Input, OnInit } from "@angular/core";

@Component({
	selector: "app-months-view-template",
	templateUrl: "./months-view-template.component.html",
	styleUrls: ["./months-view-template.component.scss"]
})
export class MonthsViewTemplateComponent implements OnInit {
	@Input() date: Date;
	weeks: string[][];
	weekDays: string[];

	ngOnInit(): void {
		this.weekDays = moment.weekdaysShort();
		this.weeks = this.generateMonthView(this.date);
	}

	generateMonthView(date: Date): string[][] {
		const startOfMonth = moment(date).startOf("month").startOf("week");
		const endOfMonth = moment(date).endOf("month").endOf("week");

		const days = [];
		let currentDate = startOfMonth;

		while (currentDate <= endOfMonth) {
			const week = [];
			for (let i = 0; i < 7; i++) {
				week.push(currentDate.format("D"));
				currentDate = currentDate.add(1, "day");
			}
			days.push(week);
		}
		return days;
	}
}
