import { GetWeekViewArgs, WeekView } from "calendar-utils";

export interface Room {
	id: number;
	name: string;
}

export interface DayViewScheduler extends WeekView {
	rooms: Room[];
}

export interface GetWeekViewArgsWithRooms extends GetWeekViewArgs {
	rooms: Room[];
}

export interface ICustomHourSegmentEvent {
	date: Date;
	sourceEvent: MouseEvent;
	roomIndex?: number;
	hourSegment?: Date;
}

// doctor/staff
export interface staffs {
	uuid: string;
	name: string;
}
