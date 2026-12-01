import {
	ChangeDetectorRef,
	Component,
	ElementRef,
	EventEmitter,
	Inject,
	Input,
	LOCALE_ID,
	OnChanges,
	Output,
	SimpleChanges
} from "@angular/core";
import { CalendarWeekViewComponent, DateAdapter, getWeekViewPeriod } from "angular-calendar";
import { WeekViewTimeEvent, CalendarEvent, WeekViewAllDayEvent } from "calendar-utils";
import { DragEndEvent, DragMoveEvent } from "angular-draggable-droppable";
import { DayViewScheduler, ICustomHourSegmentEvent, Room } from "../model/schedule-calendar.model";
import { DayViewSchedulerCalendarUtils } from "../service/day-view-scheduler-calendar-utils.service";
import { format } from "date-fns";
import { formatLocalDateTime } from "@shared/functions/date.functions";

@Component({
	selector: "app-week-room-view",
	templateUrl: "./week-room-view.component.html",
	styleUrls: ["./week-room-view.component.scss"]
})
export class WeekRoomViewComponent extends CalendarWeekViewComponent implements OnChanges {
	@Input() rooms: Room[] = [];
  @Input() override daysInWeek: number = 7;
  @Input() override hourDuration: number = 30;
  @Input() override hourSegments: number = 1;
  @Input() override hourSegmentHeight: number = 50;
  override weekStartsOn: number = 0;


	@Output() userChanged = new EventEmitter();
	@Output() hourSegmentClickEvent: EventEmitter<ICustomHourSegmentEvent> = new EventEmitter<ICustomHourSegmentEvent>();

	override view: DayViewScheduler;
  public weekView: DayViewScheduler[] = [];

	constructor(
		protected override cdr: ChangeDetectorRef,
		protected override utils: DayViewSchedulerCalendarUtils,
		@Inject(LOCALE_ID) locale: string,
		protected override dateAdapter: DateAdapter,
		protected override element: ElementRef<HTMLElement>
	) {
		super(cdr, utils, locale, dateAdapter, element);
	}

	trackByUserId = (index: number, row: Room) => row.id;

  override ngOnInit(): void {
    super.ngOnInit();
    this.getViews();
  }

	override ngOnChanges(changes: SimpleChanges): void {
		super.ngOnChanges(changes);
    
		if (changes["rooms"]) {
			this.refreshBody();
			this.emitBeforeViewRender();
		}

    this.getViews();
	}

	override getDayColumnWidth(eventRowContainer: HTMLElement): number {
		return Math.floor(eventRowContainer.offsetWidth / this.rooms.length);
	}

	override dragMove(dayEvent: WeekViewTimeEvent, dragEvent: DragMoveEvent) {
		if (this.snapDraggedEvents) {
			const newRoom = this.getDraggedUserColumn(dayEvent, dragEvent.x);
			const newEventTimes = this.getDragMovedEventTimes(dayEvent, { ...dragEvent, x: 0 }, this.dayColumnWidth, true);
			const originalEvent = dayEvent.event;
			const adjustedEvent = {
				...originalEvent,
				...newEventTimes,
				meta: { ...originalEvent.meta, room: newRoom }
			};
			const tempEvents = this.events.map(event => {
				if (event === originalEvent) {
					return adjustedEvent;
				}
				return event;
			});
			this.restoreOriginalEvents(tempEvents, new Map([[adjustedEvent, originalEvent]]));
		}
		this.dragAlreadyMoved = true;
	}

	override dragEnded(
		weekEvent: WeekViewAllDayEvent | WeekViewTimeEvent,
		dragEndEvent: DragEndEvent,
		dayWidth: number,
		useY = false
	) {
		super.dragEnded(
			weekEvent,
			{
				...dragEndEvent,
				x: 0
			},
			dayWidth,
			useY
		);
		const newRoom = this.getDraggedUserColumn(weekEvent, dragEndEvent.x);
		if (newRoom && newRoom !== weekEvent.event.meta.room) {
			this.userChanged.emit({ event: weekEvent.event, newRoom });
		}
	}

	protected override getWeekView(events: CalendarEvent[]) {
		return this.utils.getWeekView({
			events,
			rooms: this.rooms,
			viewDate: this.viewDate,
			weekStartsOn: this.weekStartsOn,
			excluded: this.excludeDays,
			precision: this.precision,
			absolutePositionedEvents: true,
			hourSegments: this.hourSegments,
			dayStart: {
				hour: this.dayStartHour,
				minute: this.dayStartMinute
			},
			dayEnd: {
				hour: this.dayEndHour,
				minute: this.dayEndMinute
			},
			segmentHeight: this.hourSegmentHeight,
			weekendDays: this.weekendDays,
			...getWeekViewPeriod(this.dateAdapter, this.viewDate, this.weekStartsOn, this.excludeDays, this.daysInWeek)
		});
	}

  public getViews() {
    this.weekView = this.utils.getWeekViewWithRoom({
			events: this.events,
			rooms: this.rooms,
			viewDate: this.viewDate,
			weekStartsOn: this.weekStartsOn,
			excluded: this.excludeDays,
			precision: this.precision,
			absolutePositionedEvents: true,
			hourSegments: this.hourSegments,
			dayStart: {
				hour: this.dayStartHour,
				minute: this.dayStartMinute
			},
			dayEnd: {
				hour: this.dayEndHour,
				minute: this.dayEndMinute
			},
			segmentHeight: this.hourSegmentHeight,
			weekendDays: this.weekendDays,
			...getWeekViewPeriod(this.dateAdapter, this.viewDate, this.weekStartsOn, this.excludeDays, this.daysInWeek)
		});
  }

	private getDraggedUserColumn(dayEvent: WeekViewTimeEvent | WeekViewAllDayEvent, xPixels: number) {
		const columnsMoved = Math.round(xPixels / this.dayColumnWidth);
		const currentColumnIndex = this.view.rooms.findIndex(room => room === dayEvent.event.meta.room);
		const newIndex = currentColumnIndex + columnsMoved;
		return this.view.rooms[newIndex];
	}

	public handleHourSegmentClick(data: ICustomHourSegmentEvent) {
		const newEventDateTime =
			formatLocalDateTime(data.date, "YYYY-MM-DD") + " " + formatLocalDateTime(data?.hourSegment ?? data.date, "HH:mm");

		this.hourSegmentClickEvent.emit({ ...data, date: new Date(newEventDateTime) });
    this.getViews();
	}

	public formatDateToWeekDay(date: Date): string {
		return format(date, "EEEE");
	}

	public formatDateToDay(date: Date): string {
		return format(date, "dd");
	}

}
