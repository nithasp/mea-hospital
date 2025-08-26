import { CalendarEvent, CalendarView } from "angular-calendar";
import moment from "moment-timezone";

import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { Room } from "@ui/schedule-calendar/model/schedule-calendar.model";
import { ScheduleCalendarComponent } from "@ui/schedule-calendar/schedule-calendar.component";

import { formatINDateStringToDate } from "@shared/functions";

interface IRoomEvents extends ORReviewsViewModel {
	start_time: moment.Moment;
	end_time: moment.Moment;
}
@Component({
	selector: "app-request-schedule-view",
	templateUrl: "./request-schedule-view.component.html",
	styleUrls: ["./request-schedule-view.component.scss"]
})
export class RequestScheduleViewComponent implements AfterViewInit, OnInit {
	@Input() orReviewsViewModel: ORReviewsViewModel;
	@Input() isConfirmBtnVisible: boolean = false;
  @Input() isCancelBtnVisible: boolean = false;
	@Input() existingEvent: { approxTime: string; time: string; date: string }[];
	@Output() eventAdded: EventEmitter<CalendarEvent> = new EventEmitter<CalendarEvent>();
	@Output() eventUpdated: EventEmitter<CalendarEvent> = new EventEmitter<CalendarEvent>();
	@Output() cancelClicked: EventEmitter<void> = new EventEmitter<void>();
	@Output() confirmClicked: EventEmitter<void> = new EventEmitter<void>();
	@ViewChild("OR_schedule_calender") ORScheduleCalender: ScheduleCalendarComponent;

	public CalendarView = CalendarView;
	public selectedDate: Date;
	public rooms: Room[] = [];
	public eventData: CalendarEvent<IRoomEvents>[] = [];
	public statusMapping = {
		pending: "yellow",
		scheduled: "primary",
		completed: "cyan",
		cancelled: "error"
	};

	ngOnInit(): void {
		this.rooms = this.orReviewsViewModel.room_ids.map(item => {
			const room: Room = {
				id: item.room_info.id,
				name: item.room_info.room_name
			};
			return room;
		});
		this.selectedDate = new Date(`${this.orReviewsViewModel.preferred_date} ${this.orReviewsViewModel.preferred_time}`);
	}

	ngAfterViewInit() {
    const [prefHour, prefMin] = this.orReviewsViewModel.preferred_time.split(":").map(Number);
    let startDateTime =  new Date(formatINDateStringToDate(this.orReviewsViewModel.preferred_date).setHours(prefHour, prefMin));
    
		const [addHour, addMin] = this.orReviewsViewModel.approx_duration.split(":").map(Number);
    let endDateTime =  new Date(startDateTime);
		endDateTime =  new Date(endDateTime.setHours(endDateTime.getHours() + addHour , endDateTime.getMinutes() + addMin));

		const newEvent: CalendarEvent = {
			title: "New event",
			start: startDateTime  ,
			end: endDateTime,
			color: {
				primary: "var(--primary-default)",
				secondary: "var(--highlight)"
			},
			draggable: true,
			resizable: {
				beforeStart: true,
				afterEnd: true
			},
			meta: {
				status: "scheduling",
				room: this.rooms.find(row => row.id === this.orReviewsViewModel.room_ids[0].room_info.id) ?? this.rooms[0]
			}
		};
		this.eventData = [...this.eventData, newEvent];

		setTimeout(() => {
			this.ORScheduleCalender.viewDate = startDateTime;
			++this.ORScheduleCalender.newEventsAdded;
		}, 500);
	}

	public eventUpdate(data: CalendarEvent) {
		this.eventUpdated.emit(data);
	}
	public eventAdding(data: CalendarEvent) {
		this.eventAdded.emit(data);
	}

	public setExistingEvent() {
		this.existingEvent.map(item => {
      const [prefHour, prefMin] = this.orReviewsViewModel.preferred_time.split(":").map(Number);
      let startDateTime =  new Date(formatINDateStringToDate(this.orReviewsViewModel.preferred_date).setHours(prefHour, prefMin));
      
      const [addHour, addMin] = this.orReviewsViewModel.approx_duration.split(":").map(Number);
      let endDateTime =  new Date(startDateTime);
      endDateTime =  new Date(endDateTime.setHours(endDateTime.getHours() + addHour , endDateTime.getMinutes() + addMin));
      
			const newEvent: CalendarEvent = {
				title: "New event",
				start: startDateTime,
		  	end: endDateTime,
				color: {
					primary: "var(--accent-default)",
					secondary: "var(--accent-100)"
				},
				draggable: false,
				resizable: {
					beforeStart: false,
					afterEnd: false
				},
				meta: {
					status: "scheduling",
					room: this.rooms.find(row => row.id === this.orReviewsViewModel.room_ids[0].room_info.id) ?? this.rooms[0]
				}
			};
			this.eventData.push(newEvent);
		});
	}
}
