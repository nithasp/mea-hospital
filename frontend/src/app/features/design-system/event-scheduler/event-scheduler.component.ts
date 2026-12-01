import { CalendarEvent } from "angular-calendar";
import moment from "moment-timezone";

import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { Room } from "@ui/schedule-calendar/model/schedule-calendar.model";
import { ScheduleCalendarModule } from "@ui/schedule-calendar/schedule-calendar.module";
import { CalendarEventHelper } from "@ui/shared-resources/class/calendar-event.class";

interface ISampleEvents {
	id: number;
	operation: string;
	preferred_date: string;
	preferred_time: string;
	approx_duration: string;
	or_request_status: string;
	patient_name: string;
	surgeon_name: string;
	appointment_note?: string;
	start_time?: string;
	end_time?: string;
	room: Room;
}

@Component({
	selector: "app-event-scheduler-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, ScheduleCalendarModule],
	templateUrl: "./event-scheduler.component.html",
	styleUrls: ["./event-scheduler.component.scss"]
})
export class EventSchedulerDemoComponent implements OnInit {
	rooms: Room[] = [
		{
			id: 0,
			name: "OR-PRH2"
		},
		{
			id: 1,
			name: "OR-PRH1"
		},
		{
			id: 2,
			name: "Labor Room2 - MCH"
		},
		{
			id: 3,
			name: "Operation Room 01"
		},
		{
			id: 4,
			name: "Labor Room4 - MCH"
		}
	];

	sampleData: ISampleEvents[] = [
		{
			id: 1,
			preferred_date: "2024-02-08",
			preferred_time: "09:00",
			approx_duration: "02:00",
			or_request_status: "pending",
			operation: "Appendectomy",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[0]
		},
		{
			id: 2,
			preferred_date: "2024-02-08",
			preferred_time: "14:30",
			approx_duration: "01:30",
			or_request_status: "scheduled",
			operation: "Cataract surgery",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[1]
		},
		{
			id: 3,
			preferred_date: "2024-02-09",
			preferred_time: "10:00",
			approx_duration: "01:00",
			or_request_status: "completed",
			operation: "Knee replacement",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[2]
		},
		{
			id: 4,
			preferred_date: "2024-02-09",
			preferred_time: "15:00",
			approx_duration: "02:30",
			or_request_status: "scheduled",
			operation: "Hip replacement",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[3]
		},
		{
			id: 5,
			preferred_date: "2024-02-14",
			preferred_time: "11:30",
			approx_duration: "03:00",
			or_request_status: "cancelled",
			operation: "Coronary artery bypass graft (CABG)",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[4]
		},
		{
			id: 6,
			preferred_date: "2024-02-14",
			preferred_time: "13:00",
			approx_duration: "02:00",
			or_request_status: "completed",
			operation: "Hysterectomy",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[0]
		},
		{
			id: 7,
			preferred_date: "2024-02-11",
			preferred_time: "08:00",
			approx_duration: "04:00",
			or_request_status: "scheduled",
			operation: "Tonsillectomy",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[1]
		},
		{
			id: 8,
			preferred_date: "2024-02-11",
			preferred_time: "14:00",
			approx_duration: "01:30",
			or_request_status: "scheduled",
			operation: "Gallbladder removal (Cholecystectomy)",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[2]
		},
		{
			id: 9,
			preferred_date: "2024-02-12",
			preferred_time: "09:30",
			approx_duration: "02:00",
			or_request_status: "pending",
			operation: "Hernia repair",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note:
				"A Big Sample note: Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged",
			room: this.rooms[3]
		},
		{
			id: 10,
			preferred_date: "2024-02-12",
			preferred_time: "13:30",
			approx_duration: "01:30",
			or_request_status: "scheduled",
			operation: "Prostatectomy",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[4]
		},
		{
			id: 11,
			preferred_date: "2024-02-08",
			preferred_time: "12:00",
			approx_duration: "14:00",
			or_request_status: "completed",
			operation: "Prostatectomy",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[1]
		},
		{
			id: 12,
			preferred_date: "2024-02-08",
			preferred_time: "15:00",
			approx_duration: "16:00",
			or_request_status: "scheduled",
			operation: "Prostatectomy",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[5]
		},
		{
			id: 13,
			preferred_date: "2024-02-08",
			preferred_time: "07:00",
			approx_duration: "09:30",
			or_request_status: "cancelled",
			operation: "Prostatectomy",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[4]
		},
		{
			id: 14,
			preferred_date: "2024-02-08",
			preferred_time: "18:30",
			approx_duration: "23:59",
			or_request_status: "cancelled",
			operation: "Prostatectomy",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[2]
		},
		{
			id: 15,
			preferred_date: "2024-02-08",
			preferred_time: "18:30",
			approx_duration: "23:59",
			or_request_status: "cancelled",
			operation: "Prostatectomy",
			patient_name: "Mrs Somsak Boonrueng",
			surgeon_name: "Dr. Oliver Hasann",
			appointment_note: "",
			room: this.rooms[2]
		}
	];

	isLoading: boolean = false;

	eventData: CalendarEvent<ISampleEvents>[] = [];

	statusMapping = {
		pending: "yellow",
		scheduled: "primary",
		completed: "cyan",
		cancelled: "error"
	};

	ngOnInit(): void {
		this.eventData = this.sampleData
			.map(row => {
				const [addHour, addMin] = row.approx_duration.split(":");
				const startDateTime = moment(`${row.preferred_date}T${row.preferred_time}`).local();
				const endTime = startDateTime.clone().local().add(addHour, "hours").add(addMin, "minutes");
				return {
					...row,
					start_time: startDateTime.format("YYYY-MM-DD HH:mm"),
					end_time: endTime.format("YYYY-MM-DD HH:mm")
				};
			})
			.map(row =>
				CalendarEventHelper.mapData(
					row,
					["id"],
					["start_time"],
					["end_time"],
					["or_request_status"],
					["pending"],
					["operation"]
				)
			);
	}

	eventAdded(data: CalendarEvent) {
		console.log(data);
	}

	handleDateChange(data: any) {
		console.log(data);
		this.isLoading = true;
		setTimeout(() => {
			this.isLoading = false;
		}, 200);
	}
}
