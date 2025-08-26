import { Component, Input } from "@angular/core";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { CalendarEvent } from "angular-calendar";
import { DayViewSchedulerCalendarUtils } from "../service/day-view-scheduler-calendar-utils.service";

@Component({
	selector: "app-appointment-template",
	templateUrl: "./appointment-template.component.html",
	styleUrls: ["./appointment-template.component.scss"]
})
export class AppointmentTemplateComponent {
	@Input({ required: true }) eventData: CalendarEvent;
	@Input() status: Status = "accent";
	@Input() backgroundColor: string = "accent-100";

  constructor(
    private dayViewSchedulerCalendarUtils: DayViewSchedulerCalendarUtils
  ) {
	}

  public getFormattedAppointmentDate(event: CalendarEvent) {
    return this.dayViewSchedulerCalendarUtils.getFormattedAppointmentDate(event);
  }
}
