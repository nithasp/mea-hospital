import { CalendarEvent, CalendarView } from "angular-calendar";
import { Subject } from "rxjs";
import { differenceInMinutes, isSameDay, isSameMonth, startOfDay, startOfHour } from "date-fns";
import moment from "moment";

import { DatePipe, registerLocaleData } from "@angular/common";
import localeTH from "@angular/common/locales/th";
import {
	Component,
	ElementRef,
	EventEmitter,
	inject,
	Input,
	OnInit,
	Output,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormBuilder, FormControl } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

registerLocaleData(localeTH);

interface DoctorEvents {
	[doctor: string]: CalendarEvent[];
}

type calendarView = "day" | "month" | "year";

@Component({
	selector: "app-schedule-doctor-calender",
	templateUrl: "./schedule-doctor-calender.component.html",
	styleUrls: ["./schedule-doctor-calender.component.scss"]
})
export class ScheduleDoctorCalenderComponent extends BaseComponent implements OnInit {
	@Input() events: CalendarEvent[] = [];
	@Input() eventsViewTemplateRef: TemplateRef<any> | null;
	@Input() headerTemplateRef: TemplateRef<any> | null;
	@Input() monthCellTemplateRef: TemplateRef<any>;
	@Input() isEventLoad: any;
	@Input() selectedDoctors: Array<{ id: string; name: string }>;

	@ViewChild("scrollContainer") scrollContainer: ElementRef<HTMLElement>;

	view: CalendarView = CalendarView.Day;
	CalendarView = CalendarView;

	viewDate: Date = moment().toDate();
	activeDayIsOpen: boolean = true;

	doctorsEvents: DoctorEvents = {};
	public viewTabList: ITab[] = [];
	public selectedTabIndex: number = 2;
	public viewSelectControl: FormControl<string | null>;

	@ViewChild("tabTemplate") tabViewTemplate: TemplateRef<any>;
	@ViewChild("customEventTemplate", { static: true }) customEventTemplate: TemplateRef<any>;
	@ViewChild("customHeaderTemplate", { static: true }) customHeaderTemplate: TemplateRef<any>;
	@ViewChild("customheaderCellTemp", { static: true }) customheaderCellTemp: TemplateRef<any>;
	@Output() eventClicked: EventEmitter<CalendarEvent> = new EventEmitter<CalendarEvent>();
	@Output() tabChanged: EventEmitter<any> = new EventEmitter<any>();

	public refresh = new Subject<void>();
	public locale: string = "en";

	private datePipe = inject(DatePipe);

	// private translocoService = inject(TranslocoService);

	constructor(private fb: FormBuilder, private translocoService: TranslocoService) {
		super();
	}

	ngOnInit() {
		this.translocoService.langChanges$.pipe(this.pickUntil()).subscribe({
			next: lang => (this.locale = lang)
		});

		this.viewSelectControl = this.fb.control(this.view);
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
		this.setView(CalendarView.Day);
		// this.updateCurrentTimeMarkerPosition();

		this.scrollToCurrentView();
	}

	get formattedDate(): any {
		return this.datePipe.transform(this.viewDate, "dd-MM-yyyy");
	}

	public viewTabChange(selectedTab: ITab) {
		if (selectedTab.id === CalendarView.Month) {
			this.setView(CalendarView.Month);
			this.viewSelectControl.setValue(selectedTab.id as string);
			this.selectedTabIndex = 0;
		}
		if (selectedTab.id === CalendarView.Week) {
			this.setView(CalendarView.Week);
			this.viewSelectControl.setValue(selectedTab.id as string);
			this.selectedTabIndex = 1;
		}
		if (selectedTab.id === CalendarView.Day) {
			this.setView(CalendarView.Day);
			this.viewSelectControl.setValue(selectedTab.id as string);
			this.selectedTabIndex = 2;
		}
	}

	public inputDateChanged(selectedDate: { date: Date | null; viewMode: calendarView }) {
		if (!selectedDate.date) return;
		this.setDate(selectedDate.date);
		this.setView(selectedDate.viewMode as CalendarView);
	}

	// BKP
	// getUniqueDepartments() {
	// 	const uniqueDepartments = this.events.map(event => event.meta.departmentName);
	// 	return Array.from(new Set(uniqueDepartments));
	// }

	getDoctorEvent(): any {
		const doctorsEvents: any = {};
		this.selectedDoctors.forEach(row => {
			doctorsEvents[`${row.id}`] = this.events.filter(item => item.meta.doctorUuid === row.id);
		});

		if ((Object.keys(doctorsEvents) ?? []).length > 1) {
			this.viewTabChange({
				id: CalendarView.Day,
				contentTemplate: undefined as any
			});
		}

		this.doctorsEvents = doctorsEvents;

		return doctorsEvents;
	}

	setDate(date: Date) {
		this.viewDate = date;
		this.tabChanged.emit({ view: this.view, date });
	}

	setView(view: CalendarView) {
		this.view = view;
		this.tabChanged.emit({ view, date: this.viewDate });
	}

	closeOpenMonthViewDay() {
		this.activeDayIsOpen = false;
		this.setDate(this.viewDate);
	}

	dayClicked({ day }: { day: any }): void {
		if (isSameMonth(day.date, this.viewDate)) {
			if ((isSameDay(this.viewDate, day.date) && this.activeDayIsOpen === true) || day.events.length === 0) {
				this.activeDayIsOpen = false;
			} else {
				this.activeDayIsOpen = true;
				this.setDate(day.date);
			}
		}
	}

	public handleEvent(action: string, event: CalendarEvent): void {
		this.eventClicked.emit(event);
	}

	objectKeys(obj: any): string[] {
		return Object.keys(obj);
	}

	private scrollToCurrentView() {
		if (this.view === CalendarView.Week || CalendarView.Day) {
			// each hour is 60px high, so to get the pixels to scroll it's just the amount of minutes since midnight
			const minutesSinceStartOfDay = differenceInMinutes(startOfHour(new Date()), startOfDay(new Date()));
			const headerHeight = this.view === CalendarView.Week ? 60 : 0;
			this.scrollContainer.nativeElement.scrollTop = minutesSinceStartOfDay + headerHeight;
		}
	}

	updateCurrentTimeMarkerPosition() {
		const currentTime = new Date();
		const currentHour = currentTime.getHours();
		const currentMinutes = currentTime.getMinutes();
		const marker = this.scrollContainer.nativeElement.querySelector(".current-time-marker") as HTMLElement;
		if (marker) {
			marker.style.top = `calc(((100% / 24) * ${currentHour}) + ((100% / 1440) * ${currentMinutes}))`;
		}
	}
}
