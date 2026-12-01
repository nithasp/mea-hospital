import { CalendarEvent, CalendarEventAction, CalendarEventTimesChangedEvent, CalendarView } from "angular-calendar";
import { Subject } from "rxjs";
import { EventColor, WeekDay } from "calendar-utils";
import { addHours, isSameDay, isSameMonth } from "date-fns";
import { groupBy } from "lodash";
import moment from "moment-timezone";

import { registerLocaleData } from "@angular/common";
import localeTH from "@angular/common/locales/th";
import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormBuilder, FormControl } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TAB_LOAD_DELAY } from "@shared/constants/utility";
import {
	addDurationWIthFormat,
	formatDate,
	getDateObject,
	getEndOfMonth,
	getEndOfWeek,
	getStartOfMonth,
	getStartOfWeek
} from "@shared/functions";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { ICustomHourSegmentEvent, Room } from "./model/schedule-calendar.model";
import { DayViewSchedulerCalendarUtils } from "./service/day-view-scheduler-calendar-utils.service";

registerLocaleData(localeTH);

//moment.tz.setDefault("en"); By This line, timezones are changed everywhere,commenting this-part.

const colors: Record<string, EventColor> = {
	cyan: {
		primary: "var(--cyan-default)",
		secondary: "var(--cyan-100)"
	},
	blue: {
		primary: "var(--primary-default)",
		secondary: "var(--highlight)"
	},
	yellow: {
		primary: "var(--yellow-default)",
		secondary: "var(--yellow-100)"
	},
	grey: {
		primary: "var(--accent-default)",
		secondary: "var(--accent-100)"
	}
};

type calendarView = "day" | "month" | "year";

interface StatusMapping {
	[key: string]: string;
}

@Component({
	selector: "app-schedule-calendar",
	templateUrl: "./schedule-calendar.component.html",
	styleUrls: ["./schedule-calendar.component.scss"]
})
export class ScheduleCalendarComponent extends BaseComponent implements OnInit, OnChanges, AfterViewInit {
	@ViewChild("tabViewTemplate") tabViewTemplate: TemplateRef<any>;
	@ViewChild("monthCalendarTemplate") monthCalendarTemplate: TemplateRef<any>;
	@ViewChild("weekCalendarTemplate") weekCalendarTemplate: TemplateRef<any>;
	@ViewChild("dayCalendarTemplate") dayCalendarTemplate: TemplateRef<any>;

	@Input() events: CalendarEvent<any>[] = [];
	@Input() rooms: Room[] = [];
	@Input() newEventDate: Date | null;
	@Input() newEventStartTime: string | null;
	@Input() newEventEndTime: string | null;
	@Input() statusMapping: StatusMapping;
	@Input() viewSelectionMode: "dropdown" | "tab" = "dropdown";
	@Input() initialView: CalendarView = CalendarView.Day;
	@Input() showThreeDaysView: boolean = true;
	@Input() showListView: boolean = false;
	@Input() listViewTemplate: TemplateRef<any> | null;
	@Input() dateSelectionOnLeft: boolean = false;
	@Input() allowMultiplePerDay: boolean = true;
	@Input() isLoading: boolean = false;
	@Input() eventsViewTemplateRef: TemplateRef<any> | null;
	@Input() weeksCellTemplateRef: TemplateRef<any> | null;
	@Input() monthCellTemplateRef: TemplateRef<any> | null;
	@Input() allowNewEvent: boolean = true;
	@Input() eventMode: "ROOM" | "STAFF" = "ROOM";
	@Input() isEventLoad?: boolean = false;
	@Input() dateSelection?: Date | undefined;

	@Output() eventAdded: EventEmitter<CalendarEvent> = new EventEmitter<CalendarEvent>();
	@Output() eventUpdated: EventEmitter<CalendarEvent> = new EventEmitter<CalendarEvent>();
	@Output() dateChanges: EventEmitter<{ type: string | null; from: string; to?: string }> = new EventEmitter<{
		type: string | null;
		from: string;
		to?: string;
	}>();
	@Output() eventClicked: EventEmitter<CalendarEvent> = new EventEmitter<CalendarEvent>();
	@Output() dateSelectionChange = new EventEmitter<Date | undefined>();

	public view: CalendarView = CalendarView.Day;
	public locale: string = "en";

	public CalendarView = CalendarView;
	public viewList: AutoCompleteOption<{}>[] = [
		{
			id: CalendarView.Day,
			value: "day",
			data: {}
		},
		{
			id: CalendarView.Week,
			value: "week",
			data: {}
		},
		{
			id: CalendarView.Month,
			value: "month",
			data: {}
		}
	];

	public viewTabList: ITab[] = [];
	public selectedTabIndex: number = 0;

	public viewSelectControl: FormControl<string | null>;

	public viewDate: Date = new Date();

	public newEventsAdded: number = 0;
	public modalData: {
		action: string;
		event: CalendarEvent;
	};

	public actions: CalendarEventAction[] = [
		{
			label: `<img class="inline w-4" src='assets/icons/delete.svg' />`,
			a11yLabel: "Delete",
			onClick: ({ event }: { event: CalendarEvent }): void => {
				this.events = this.events.filter(iEvent => iEvent !== event);
				this.handleEvent("Deleted", event);
			}
		}
	];

	public refresh = new Subject<void>();
	public activeDayIsOpen: boolean = true;

	public doctors: any[];

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private dayViewSchedulerCalendarUtils: DayViewSchedulerCalendarUtils
	) {
		super();
	}

	ngOnInit(): void {
		this.viewSelectControl = this.fb.control(this.initialView);

		this.translocoService.langChanges$.pipe(this.pickUntil()).subscribe({
			next: lang => (this.locale = lang)
		});

		if (this.newEventDate && this.newEventStartTime) {
			const newEvent = {
				title: "New event",
				start: this.newEventDate,
				end: addHours(this.newEventDate, 1),
				color: colors["blue"],
				draggable: true,
				resizable: {
					beforeStart: true,
					afterEnd: true
				},
				actions: this.actions,
				meta: {
					status: "scheduling",
					room: this.rooms[1]
				}
			};

			this.addEvent(newEvent);
		}

		if (this.showThreeDaysView) {
			this.viewList.push({
				id: "3days",
				value: "three_days",
				data: {}
			});
		}

		if (this.showListView) {
			this.viewList.push({
				id: "list",
				value: "list",
				data: {}
			});
		}

		this.reloadView();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["events"]) {
			if (!changes["events"].currentValue) this.events = [];
			if (!changes["events"].firstChange) this.refresh.next();
		}

		if (changes["events"] && this.isEventLoad) {
			this.refreshView();
		}
		if (changes["dateSelection"]) {
			this.updateViewDate(changes["dateSelection"].currentValue);
		}
	}

	reloadView() {
		this.emitDataChanges(this.viewDate);
	}

	updateViewDate(newDate?: Date) {
		console.log("update date", newDate);
		if (newDate) {
			this.viewDate = newDate;
			this.refreshView();
		}
	}

	refreshView(): void {
		this.refresh.next();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.viewTabList = [
				{
					id: CalendarView.Month,
					label$: this.translocoService.selectTranslate("month", {}, "ui"),
					contentTemplate: this.tabViewTemplate
				},
				{
					id: CalendarView.Week,
					label$: this.translocoService.selectTranslate("week", {}, "ui"),
					contentTemplate: this.tabViewTemplate
				},
				{
					id: CalendarView.Day,
					label$: this.translocoService.selectTranslate("day", {}, "ui"),
					contentTemplate: this.tabViewTemplate
				}
			];

			if (this.showThreeDaysView) {
				const threeDayView: ITab = {
					id: "3days",
					label$: this.translocoService.selectTranslate("three_days", {}, "ui"),
					contentTemplate: this.tabViewTemplate
				};

				this.viewTabList.splice(2, 0, threeDayView);
			}

			if (this.showListView) {
				this.viewTabList.push({
					id: "list",
					label$: this.translocoService.selectTranslate("list", {}, "ui"),
					contentTemplate: this.tabViewTemplate
				});
			}

			const initialViewIndex = this.viewTabList.findIndex(row => row.id === this.initialView);

			if (initialViewIndex) {
				this.selectedTabIndex = this.viewTabList.findIndex(row => row.id === this.initialView);
			}

			setTimeout(() => {
				if (this.viewSelectionMode === "dropdown") {
					this.view = this.initialView;
				} else {
					const selectedTab = this.viewTabList.find(row => row.id == this.initialView);
					if (selectedTab) this.viewTabChange(selectedTab, "initial-view");
				}

				this.viewSelectControl.setValue(this.initialView);
			}, 100);
		}, TAB_LOAD_DELAY);
	}

	public get validViewMode(): CalendarView {
		if (this.viewSelectControl.value === "3days") return CalendarView.Week;
		else if (this.viewSelectControl.value === "list") return CalendarView.Month;
		else return this.view;
	}

	public get daysInWeek(): number {
		return this.viewSelectControl.value === "3days" ? 3 : 7;
	}

	public viewTabChange(selectedTab: ITab, triggeredFrom?: string) {
		if (selectedTab.id === CalendarView.Week) {
			this.viewDate = getDateObject(getStartOfWeek(this.viewDate));
		}

		// if (this.viewSelectControl.value === "list") return;

		if (selectedTab.id === CalendarView.Day && triggeredFrom === "tab-change") {
			this.viewDate = new Date();
		}

		this.viewSelectControl.setValue(selectedTab.id as string);
		const tabIndex = this.viewTabList.findIndex(row => row.id == selectedTab.id);
		this.selectedTabIndex = tabIndex;
		this.setView(selectedTab.id as CalendarView);

		this.emitDataChanges(this.viewDate);
	}

	public dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
		if (isSameMonth(date, this.viewDate)) {
			if ((isSameDay(this.viewDate, date) && this.activeDayIsOpen === true) || events.length === 0) {
				this.activeDayIsOpen = false;
			} else {
				this.activeDayIsOpen = true;
			}
			this.viewDate = date;
			this.selectedTabIndex = this.showThreeDaysView ? 3 : 2;
		}
	}

	public changeDay(date: Date) {
		this.viewDate = date;
		this.view = CalendarView.Day;
		this.viewSelectControl.setValue(CalendarView.Day);
	}

	public eventTimesChanged({ event, newStart, newEnd }: CalendarEventTimesChangedEvent): void {
		const updatedEvent: CalendarEvent = {
			...event,
			start: newStart,
			end: newEnd
		};

		this.events = this.events.map(iEvent => {
			if (iEvent === event) {
				return updatedEvent;
			}
			return iEvent;
		});

		this.handleEvent("Dropped or resized", event);

		this.eventUpdated.emit(updatedEvent);
	}

	public handleEvent(action: string, event: CalendarEvent): void {
		this.eventClicked.emit(event);
	}

	public addEvent(newEvent: CalendarEvent): void {
		if (this.allowNewEvent) {
			this.events.push(newEvent);
			this.eventAdded.emit(newEvent);
			this.refresh.next();
		}
	}

	public deleteEvent(eventToDelete: CalendarEvent) {
		this.events = this.events.filter(event => event !== eventToDelete);
		this.refresh.next();
	}

	public setView(view: CalendarView) {
		this.view = view;
		this.viewSelectControl.setValue(view);
	}

	public calendarViewChange(selectedView: AutoCompleteOption<any> | AutoCompleteOption<any>[]) {
		if (!Array.isArray(selectedView)) {
			if (selectedView.id === CalendarView.Week) {
				this.viewDate = new Date(getStartOfWeek(this.viewDate, 7));
			}

			this.setView(selectedView.id);
		}
	}

	public closeOpenMonthViewDay() {
		this.activeDayIsOpen = false;
	}

	public handleHourClick(clickedHour: ICustomHourSegmentEvent) {
		const newEvent = {
			title: "New event",
			start: clickedHour.date,
			end: addHours(clickedHour.date, 1),
			color: colors["blue"],
			draggable: true,
			resizable: {
				beforeStart: true,
				afterEnd: true
			},
			actions: this.actions,
			meta: {
				status: "scheduling",
				room: {}
			}
		};

		if (clickedHour?.roomIndex !== undefined && clickedHour?.roomIndex !== null) {
			const selectedRoom = this.rooms[clickedHour.roomIndex];

			if (selectedRoom) newEvent.meta.room = selectedRoom;
		}

		if (this.allowNewEvent) {
			// To allow one new event only
			if (this.newEventsAdded == 1) {
				this.deleteEvent(this.events[this.events.length - 1]);
				--this.newEventsAdded;
			}

			this.addEvent(newEvent);

			++this.newEventsAdded;
		}
	}

	public roomChanged({ event, newRoom }: { event: CalendarEvent; newRoom: Room }) {
		event.meta.room = newRoom;
		this.events = [...this.events];
	}

	public inputDateChanged(selectedDate: { date: Date | null; viewMode: calendarView }) {
		if (!selectedDate.date) return;

		this.viewDate = selectedDate.date;

		if (this.viewSelectionMode === "tab") {
			this.viewTabChange(this.viewTabList.find(row => row.id == selectedDate.viewMode) as ITab, "date-picker");
		} else {
			this.setView(selectedDate.viewMode as CalendarView);
		}
	}

	public getFormattedAppointmentDate(event: CalendarEvent) {
		return this.dayViewSchedulerCalendarUtils.getFormattedAppointmentDate(event);
	}

	public getCurrentDaySummary(data: CalendarEvent[]) {
		const groupedData = groupBy(data, "meta.status");

		return groupedData;
	}

	public emitDataChanges(date: Date) {
		const formattedDate = formatDate(date);

		const dateChanges = {
			type: this.viewSelectControl.value,
			from: formattedDate,
			to: formattedDate
		};

		switch (this.viewSelectControl.value) {
			case CalendarView.Day:
				dateChanges.to = formattedDate;
				break;

			case CalendarView.Week:
				dateChanges.to = formatDate(getEndOfWeek(formattedDate));
				break;

			case CalendarView.Month:
				dateChanges.from = formatDate(getStartOfMonth(formattedDate));
				dateChanges.to = formatDate(getEndOfMonth(formattedDate));
				break;

			case "list":
				dateChanges.from = formatDate(getStartOfMonth(formattedDate));
				dateChanges.to = formatDate(getEndOfMonth(formattedDate));
				break;

			case "3days":
				dateChanges.to = addDurationWIthFormat(formattedDate, 2, "day");
				break;

			default:
				break;
		}

		this.dateChanges.emit(dateChanges);
	}

	onEmptySlotClicked($event: MouseEvent) {
		console.log("cc", $event);
	}

	getDoctorColumn(doctorId: string): number {
		// Example: Convert doctorId to an index for gridColumn use
		// You'll need to adjust this method based on how you track unique doctors
		const uniqueDoctorIds = [...new Set(this.events.map(event => event.meta.doctorId))];
		return uniqueDoctorIds.indexOf(doctorId) + 1; // CSS grid columns are 1-based
	}

	getDoctorEvent(event: CalendarEvent<any>): void {
		this.events = event.meta;
	}

	onUserDateChange(newDate: Date) {
		this.dateSelectionChange.emit(newDate);
	}

	weekdayHeaderClicked(event: { day: WeekDay; sourceEvent: MouseEvent }) {
		this.inputDateChanged({ date: event.day.date, viewMode: CalendarView.Day });
	}
}
