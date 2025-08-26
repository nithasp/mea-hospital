/* eslint-disable prettier/prettier */
import {
	addDays,
	addMonths,
	eachDayOfInterval,
	eachWeekOfInterval,
	endOfMonth,
	endOfWeek,
	format,
	getYear,
	isSameDay,
	isSameWeek,
	isToday,
	parse,
	startOfMonth,
	startOfWeek
} from "date-fns";

import { formatDate } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-all-view",
	templateUrl: "./all-view.component.html",
	styleUrls: ["./all-view.component.scss"]
})
export class AllViewComponent extends BaseComponent implements OnInit {
	selectedWeekControl = new FormControl();

	events: {
		title: string;
		startDate: string;
		startTime: string;
		endDate: string;
		endTime: string;
	}[] = [
		{
			title: "Event 1",
			startDate: "2023-07-25",
			startTime: "09:00",
			endDate: "2023-07-27",
			endTime: "10:00"
		},
		{
			title: "Event 2",
			startDate: "2023-07-26",
			startTime: "14:00",
			endDate: "2023-07-29",
			endTime: "15:00"
		}
	];

	// hours: number[] = Array.from({ length: 11 }, (_, i) => i + 8);
	//    hours: number[] = Array.from({ length: 24 }, (_, i) => i);
	hours: string[] = Array.from({ length: 21 }, (_, i) => {
		const hour = Math.floor(i / 2) + 8;
		const minutes = i % 2 === 0 ? "00" : "30";
		return `${hour < 10 ? "0" + hour : hour}:${minutes}`;
	});

	viewMode: "day" | "week" | "month" = "week";
	selectedDay: Date = new Date();
	selectedWeek: string;
	selectedWeekIndex: number = 0;

	weekList: Date[] = eachWeekOfInterval(
		{
			start: new Date(getYear(new Date()), 0, 1),
			end: new Date(getYear(new Date()), 11, 31)
		},
		{ weekStartsOn: 0 }
	);

	weekDays: Date[] = eachDayOfInterval({
		start: startOfWeek(new Date(), { weekStartsOn: 0 }),
		end: endOfWeek(new Date(), { weekStartsOn: 0 })
	});

	selectedMonth: Date = new Date();
	monthWeeks: Date[][] = [];

	ngOnInit() {
		this.thisWeek();
		this.selectedWeekControl.setValue(this.selectedWeekIndex);
		this.selectedWeekControl.valueChanges.pipe(this.pickUntil()).subscribe(index => {
			this.selectedWeekIndex = index;
			this.updateWeekDays();
		});
		this.updateMonthDays();
	}

	changeViewMode(mode: "day" | "week" | "month") {
		this.viewMode = mode;
	}

	// detected events by hours
	isEventActiveThisHour(startTime: string, endTime: string, hour: string): boolean {
		// Split the hours and minutes from the strings
		const [eventStartHour, eventStartMinute] = startTime.split(":").map(Number);
		const [eventEndHour, eventEndMinute] = endTime.split(":").map(Number);
		const [hourSlot, minuteSlot] = hour.split(":").map(Number);

		// Calculate total minutes from the start of the day for each time
		const eventStartTotalMinutes = eventStartHour * 60 + eventStartMinute;
		const eventEndTotalMinutes = eventEndHour * 60 + eventEndMinute;
		const hourSlotTotalMinutes = hourSlot * 60 + minuteSlot;

		return hourSlotTotalMinutes >= eventStartTotalMinutes && hourSlotTotalMinutes <= eventEndTotalMinutes;
	}

	// detected events during hours a week
	isEventActiveDuringHour(event: any, hour: string, day: Date): boolean {
		const setTime = (time: string, date: Date, seconds: number, ms: number): Date => {
			const [hours, minutes] = time.split(":").map(Number);
			const newDate = new Date(date);
			newDate.setHours(hours, minutes, seconds, ms);
			return newDate;
		};

		const eventStart = setTime(event.startTime, day, 0, 0);
		const eventEnd = setTime(event.endTime, day, 59, 999);
		const startOfSlot = setTime(hour, day, 0, 0);
		const endOfSlot = setTime(hour, day, 59, 999);

		return (
			(eventStart.getTime() >= startOfSlot.getTime() && eventStart.getTime() <= endOfSlot.getTime()) ||
			(eventEnd.getTime() >= startOfSlot.getTime() && eventEnd.getTime() <= endOfSlot.getTime()) ||
			(eventStart.getTime() <= startOfSlot.getTime() && eventEnd.getTime() >= endOfSlot.getTime())
		);
	}

	// isEventDuringDay(event: any, day: Date): boolean {
	//   const formattedDay = formatDate(day, 'yyyy-MM-dd', 'en-US');
	//   const dayDate = new Date(formattedDay);

	//   // Create date objects for the start and end of the event, without time components
	//   const eventStart = new Date(`${event.startDate}T00:00:00`);
	//   const eventEnd = new Date(`${event.endDate}T23:59:59`);

	//   // Check if the dayDate is within the eventStart and eventEnd
	//   return eventStart <= dayDate && dayDate <= eventEnd;
	// }
	isEventDuringDay(event: any, day: Date): boolean {
		const dayTimestamp = new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())).getTime();

		const eventStart = new Date(event.startDate + "T00:00:00Z").getTime();
		const eventEnd = new Date(event.endDate + "T23:59:59Z").getTime();

		return eventStart <= dayTimestamp && dayTimestamp <= eventEnd;
	}

	getEventsForDay(day: Date): any[] {
		return this.events.filter(event => this.isEventDuringDay(event, day));
	}

	isToday(date: Date) {
		return isToday(date);
	}

	// formatDay(date: Date): string {
	//   return format(date, 'EEE dd');
	// }
	formatDay(date: Date): { dayOfWeek: string; dayOfMonth: string } {
		const formattedDayOfWeek = format(date, "EEE");
		const formattedDayOfMonth = format(date, "dd");

		return { dayOfWeek: formattedDayOfWeek, dayOfMonth: formattedDayOfMonth };
	}

	formatMonthDay(day: Date): string {
		return formatDate(day, "dd", "en-US");
	}

	today() {
		this.selectedDay = new Date();
	}

	nextDay() {
		this.selectedDay = addDays(this.selectedDay, 1);
	}

	previousDay() {
		this.selectedDay = addDays(this.selectedDay, -1);
	}

	getFormattedDay(): string {
		return format(this.selectedDay, "dd-MM-yyyy");
	}

	// Weeks
	// formatWeek(date: Date): string {
	//   const weekNumber = getWeek(date, { weekStartsOn: 0 });
	//   const startDate = format(startOfWeek(date, { weekStartsOn: 0 }), 'dd-MM-yyyy');
	//   const endDate = format(endOfWeek(date, { weekStartsOn: 0 }), 'dd-MM-yyyy');
	//   return `Week ${weekNumber} (${startDate} - ${endDate})`;
	// }

	formatWeek(date: Date): string {
		const startDate = format(startOfWeek(date, { weekStartsOn: 0 }), "dd-MM-yyyy");
		const endDate = format(endOfWeek(date, { weekStartsOn: 0 }), "dd-MM-yyyy");
		return `${startDate} to ${endDate}`;
	}

	onWeekChange() {
		this.updateWeekDays();
	}

	thisWeek() {
		const now = new Date();
		const currentWeekStart = startOfWeek(now, { weekStartsOn: 0 });

		for (let i = 0; i < this.weekList.length; i++) {
			const weekStart = startOfWeek(this.weekList[i], { weekStartsOn: 0 });
			if (isSameWeek(weekStart, currentWeekStart, { weekStartsOn: 0 })) {
				this.selectedWeekIndex = i;
				this.updateWeekDays();
				this.selectedWeekControl.setValue(i, { emitEvent: false });
				break;
			}
		}
	}

	nextWeek() {
		if (this.selectedWeekIndex < this.weekList.length - 1) {
			this.selectedWeekIndex++;
			this.updateWeekDays();
			this.selectedWeekControl.setValue(this.selectedWeekIndex, { emitEvent: false });
		}
	}

	previousWeek() {
		if (this.selectedWeekIndex > 0) {
			this.selectedWeekIndex--;
			this.updateWeekDays();
			this.selectedWeekControl.setValue(this.selectedWeekIndex, { emitEvent: false });
		}
	}

	updateWeekDays() {
		const selectedWeek = this.weekList[this.selectedWeekIndex];
		const startDate = startOfWeek(selectedWeek, { weekStartsOn: 0 });
		const endDate = endOfWeek(selectedWeek, { weekStartsOn: 0 });
		this.weekDays = eachDayOfInterval({ start: startDate, end: endDate });
	}

	// Month

	isCurrentDay(date: string, day: Date) {
		const eventDate = parse(date, "yyyy-MM-dd", new Date());
		return isSameDay(eventDate, day);
	}

	isDay(day: Date): boolean {
		const currentDate = new Date();
		return isSameDay(day, currentDate);
	}

	thisMonth() {
		this.selectedMonth = new Date();
		this.updateMonthDays();
	}

	nextMonth() {
		this.selectedMonth = addMonths(this.selectedMonth, 1);
		this.updateMonthDays();
	}

	previousMonth() {
		this.selectedMonth = addMonths(this.selectedMonth, -1);
		this.updateMonthDays();
	}

	getFormattedMonth(): string {
		return format(this.selectedMonth, "MMMM-yyyy");
	}

	updateMonthDays() {
		const monthStart = startOfMonth(this.selectedMonth);
		const monthEnd = endOfMonth(this.selectedMonth);
		const monthWeeks = eachWeekOfInterval({ start: monthStart, end: monthEnd });
		this.monthWeeks = monthWeeks.map(weekStart => eachDayOfInterval({ start: weekStart, end: addDays(weekStart, 6) }));
	}

	// event
	onDaySelected(day: Date) {
		console.log("Selected day:", day);
		alert(day);
	}
}
