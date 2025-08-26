import { CalendarEvent } from "angular-calendar";
import moment from "moment";

import { Component, OnInit } from "@angular/core";

@Component({
	selector: "app-appointment-schedule",
	templateUrl: "./appointment-schedule.component.html",
	styleUrls: ["./appointment-schedule.component.scss"]
})
export class AppointmentScheduleComponent implements OnInit {
	viewDate = new Date();
	view: string = "day";
	events: CalendarEvent[] = [];

	constructor() {}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit(): void {
		this.events = [{ title: "Event 1", start: new Date("2024-05-16T10:00:00"), end: new Date("2024-05-16T11:00:00") }];
	}

	setView(view: string): void {
		this.view = view;
	}

	setViewDate(date: Date): void {
		this.viewDate = date;
	}

	previous(): void {
		this.changeDate(-1);
	}

	next(): void {
		this.changeDate(1);
	}

	today(): void {
		this.viewDate = new Date();
	}

	private changeDate(amount: number): void {
		if (this.view === "day") {
			this.viewDate = moment(this.viewDate).add(amount, "days").toDate();
		} else if (this.view === "week") {
			this.viewDate = moment(this.viewDate).add(amount, "weeks").toDate();
		} else if (this.view === "month") {
			this.viewDate = moment(this.viewDate).add(amount, "months").toDate();
		}
	}
}
