import {
	CalendarDateFormatter,
	CalendarEvent,
	CalendarEventTimesChangedEvent,
	CalendarModule,
	CalendarView
} from "angular-calendar";
import { finalize, Subject } from "rxjs";
import moment from "moment-timezone";

import { CommonModule } from "@angular/common";
import { Component, ElementRef, EventEmitter, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { SafeHtmlPipe } from "@shared/pipes/sanitize-html.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { CustomDateFormatterRegistration } from "@ui/schedule-calendar/service/custom-date-formatter-registration.provider";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { CalendarListViewComponent } from "./calendar-list-view/calendar-list-view.component";

const colors = ["emergency", "urgent", "normal", "info", "alert"];

function mapToCalendarEvent(data: any, doctorMap: any): CalendarEvent {
	// Parse dates and times from the data
	const DATE_FORMAT = "DD-MM-YYYY:HH:mm";
	const appointmentDate = moment.tz(data.appointmentDate, moment.tz.guess()).format("DD-MM-YYYY");

	const startDateTime = moment
		.tz(`${appointmentDate}:${data.appointmentStartTime}`, DATE_FORMAT, moment.tz.guess())
		.toDate();

	const endDateTime = data.appointmentEndTime
		? moment.tz(`${appointmentDate}:${data.appointmentEndTime}`, DATE_FORMAT, moment.tz.guess()).toDate()
		: undefined;

	// Create the calendar event
	const event: CalendarEvent = {
		id: data.id,
		start: startDateTime,
		end: endDateTime,
		title: data.appointmentType?.doctor || "No title",
		allDay: false, // Assumes the appointment is not an all-day event, adjust as necessary
		draggable: false, // Default to true; adjust based on specific conditions if necessary
		meta: {
			patientName: data.patientName,
			doctorName: data.doctorName,
			doctorUuid: data.doctorUuid,
			departmentUuid: data.departmentUuid,
			departmentName: data.departmentName,
			stationName: data.stationName,
			stationUuid: data.stationUuid,
			hospitalName: data.hospitalName,
			createdBy: data.created_by_name,
			updatedBy: data.updated_by_name,
			doctor: {
				firstLastWithInitials: data.doctorName
			},
			deptName: data.departmentName,
			startDateTime: startDateTime,
			endDateTime: endDateTime,
			appointmentUuid: data.id,
			appointmentTypeValue: data.appointmentType.name,
			appointmentNote: data.appointmentNote || "-",
			severityColor: doctorMap[data.doctorName] || "normal"
		}
	};

	// Optionally set other properties
	if (data.color) {
		event.color = {
			primary: data.color.primary, // Ensure these fields exist in your input data or define them accordingly
			secondary: data.color.secondary
		};
	}

	return event;
}

@Component({
	selector: "app-calendar",
	templateUrl: "./calendar.component.html",
	standalone: true,
	styleUrls: ["./calendar.component.scss"],
	imports: [
		CommonModule,
		ButtonComponent,
		IconComponent,
		CalendarModule,
		PopoverModule,
		TextInfoComponent,
		AvatarComponent,
		PersonComponent,
		IsEmptyPipe,
		CommonDatePipe,
		CommonTimePipe,
		TranslocoModule,
		SafeHtmlPipe,
		CalendarListViewComponent,
		CommonDateTimePipe,
		LoaderComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "ui" },
		{
			provide: CalendarDateFormatter,
			useClass: CustomDateFormatterRegistration
		}
	]
})
export class CalendarComponent extends BaseComponent implements OnInit {
	constructor(
		private activatedRoute: ActivatedRoute,
		private appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private utilityService: UtilityService,
		private _translocoService: TranslocoService
	) {
		super();
	}

	@ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
	@ViewChild("scrollContainer") scrollContainer: ElementRef<HTMLElement>;

	@Output() calendarClicked = new EventEmitter();

	view: CalendarView = CalendarView.Month;
	isListView = false;
	CalendarView = CalendarView;
	viewDate: Date = new Date();
	listViewDate: Date = new Date();

	modalData: {
		action: string;
		event: CalendarEvent;
	};
	refresh = new Subject<void>();
	events: CalendarEvent[] = [];
	activeDayIsOpen: boolean = false;
	patientId: string;

	protected isLoading: boolean = false;
	protected locale: string = "en";

	ngOnInit() {
		this.handleParam();
		this.getPatientsAppointmentList();

		this._translocoService.langChanges$.pipe(this.pickUntil()).subscribe({
			next: lang => (this.locale = lang)
		});
	}

	handleParam() {
		this.patientId = this.activatedRoute.snapshot.params["patientId"];
	}

	getPatientsAppointmentList() {
		const viewType = this.isListView ? "year" : this.view;
		const date_from = moment(this.viewDate).startOf(viewType).format("DD-MM-YYYY");
		const date_to = moment(this.viewDate).endOf(viewType).format("DD-MM-YYYY");

		this.events = [];
		this.isLoading = true;

		this.appointmentManagementWrapperService
			.getAppointmentList({
				patient_uuid: this.patientId,
				page_no: 1,
				page_size: 99999,
				appointment_date_range: {
					type: "range",
					date_from: date_from,
					date_to: date_to
				}
			})
			.pipe(
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					const doctorMap = this.getDoctorMap(response.content, colors);
					this.events = response.content.map(item => mapToCalendarEvent(item, doctorMap));
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	changeMonth(isAddMonth = true) {
		this.listViewDate = new Date(
			this.listViewDate.setMonth(isAddMonth ? this.listViewDate.getMonth() + 1 : this.listViewDate.getMonth() - 1)
		);
	}

	private getDoctorMap(content: any[], colors: any[]): {} {
		const colorLength = colors.length;
		return Object.keys(
			content.reduce((accumulator, current) => {
				const key = current.doctorName || "default";
				accumulator[key] = current.doctorName;
				return accumulator;
			}, {})
		)
			.map((key, index) => ({
				key,
				value: colors[index % colorLength]
			}))
			.reduce((accumulator, current) => {
				// @ts-ignore
				accumulator[current.key] = current.value;
				return accumulator;
			}, {});
	}

	eventTimesChanged({ event, newStart, newEnd }: CalendarEventTimesChangedEvent): void {
		this.events = this.events.map(iEvent => {
			if (iEvent === event) {
				return {
					...event,
					start: newStart,
					end: newEnd
				};
			}
			return iEvent;
		});
		this.handleEvent("Dropped or resized", event);
	}

	handleEvent(action: string, event: CalendarEvent): void {
		this.calendarClicked.emit(event);
		this.modalData = { event, action };
	}

	setView(view: CalendarView | string) {
		this.isListView = view === "List";
		this.view = view as CalendarView;
		this.getPatientsAppointmentList();
	}

	closeOpenMonthViewDay() {
		this.getPatientsAppointmentList();
		this.activeDayIsOpen = false;
	}

	isLessThan15Mins(startDateTime: any, endDateTime: any) {
		return moment(endDateTime).diff(moment(startDateTime), "minutes") <= 15;
	}
}
