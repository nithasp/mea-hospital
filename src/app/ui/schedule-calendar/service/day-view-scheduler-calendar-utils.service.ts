import { Injectable } from "@angular/core";
import { CalendarEvent, CalendarUtils } from "angular-calendar";
import { DayViewScheduler, GetWeekViewArgsWithRooms } from "../model/schedule-calendar.model";
import { addDurationWIthFormat, formatDateTime, formatLocalDateTime } from "@shared/functions/date.functions";
import { isSameDay } from "date-fns";

@Injectable()
export class DayViewSchedulerCalendarUtils extends CalendarUtils {
	override getWeekView(args: GetWeekViewArgsWithRooms): DayViewScheduler {
		const { period } = super.getWeekView(args);
		const view: DayViewScheduler = {
			period,
			allDayEventRows: [],
			hourColumns: [],
			rooms: [...args.rooms]
		};

		view.rooms.forEach((room, columnIndex) => {
			const events = args?.events ? args.events.filter(event => event.meta?.room?.id === room.id) : [];
			const columnView = super.getWeekView({
				...args,
				events
			});
			view.hourColumns.push(columnView.hourColumns[0]);
			columnView.allDayEventRows.forEach(({ row }, rowIndex) => {
				view.allDayEventRows[rowIndex] = view.allDayEventRows[rowIndex] || {
					row: []
				};
				view.allDayEventRows[rowIndex].row.push({
					...row[0],
					offset: columnIndex,
					span: 1
				});
			});
		});

		return view;
	}

  getWeekViewWithRoom(args: GetWeekViewArgsWithRooms): DayViewScheduler[] {
		const { period } = super.getWeekView(args);

    const startDate = formatLocalDateTime(period.start, "YYYY-MM-DD");

    const views: DayViewScheduler[] = [];

    for(let date = startDate; new Date(date) <= period.end; date = addDurationWIthFormat(date, 1, "day", "YYYY-MM-DD")) {
      const curDateObj = new Date(date);

      const view: DayViewScheduler = {
        period,
        allDayEventRows: [],
        hourColumns: [],
        rooms: [...args.rooms]
      };

      view.rooms.forEach((room, columnIndex) => {
        const events = args?.events ? args.events.filter(event => event.meta?.room?.id === room.id && isSameDay(event.start, curDateObj)) : [];
        const columnView = super.getWeekView({
          ...args,
          events
        });

        const curDateViewHour = columnView.hourColumns.filter(row => isSameDay(row.date, curDateObj));

        view.hourColumns.push(...curDateViewHour);

        columnView.allDayEventRows.forEach(({ row }, rowIndex) => {
          view.allDayEventRows[rowIndex] = view.allDayEventRows[rowIndex] || {
            row: []
          };
          view.allDayEventRows[rowIndex].row.push({
            ...row[0],
            offset: columnIndex,
            span: 1
          });
        });
      });

      views.push(view);
    }

		return views;
	}

  public getFormattedAppointmentDate(event: CalendarEvent) {
    const { start, end } = event;

    const startTime = `${this.formatTimeDigits(start.getUTCHours())}-${this.formatTimeDigits(start.getUTCMinutes())}`;
    const endTime = end ? `${this.formatTimeDigits(end.getUTCHours())}-${this.formatTimeDigits(end.getUTCMinutes())}` : startTime;

    return `${startTime} - ${endTime}, ${formatDateTime(start, "DD-MM-YYYY")}`;
  }

  public formatTimeDigits(time: number) {
    return time.toString().padStart(2, "0");
  }
}
