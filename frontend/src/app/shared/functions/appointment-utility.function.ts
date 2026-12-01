import { MatCalendarCellCssClasses } from "@angular/material/datepicker";
import { AppointmentStatusEnum } from "@shared/enums/appointment-status.enum";
import { AppointmentTypeEnum } from "@shared/enums/appointment-type.enum";
import { VisitStatusEnum } from "@shared/enums/visit-status.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { formatDate, getNumberOfSlots, isSame } from "./date.functions";
import { sumBy } from "lodash";
import { getNumberFromString } from "./utility.functions";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";
import { HolidayViewModel } from "@shared/models/view/holiday.view";

export function getAppointmentStatusColor(appointmentStatus: string) {
	switch (appointmentStatus) {
		case AppointmentStatusEnum.SCHEDULED:
			return StatusEnum.danger;
		case AppointmentStatusEnum.RE_SCHEDULED:
			return StatusEnum.primary;
		case AppointmentStatusEnum.CHECKED_IN:
		case AppointmentStatusEnum.DRAFT:
		case AppointmentStatusEnum.COMPLETED:
			return StatusEnum.cyan;
		case AppointmentStatusEnum.CANCELED:
			return StatusEnum.error;
		case AppointmentStatusEnum.PENDING:
			return StatusEnum.error;
		case AppointmentStatusEnum.IN_PROGRESS:
			return StatusEnum.primary;
		case AppointmentStatusEnum.WAITING_COMPLETE:
			return StatusEnum.danger;
		case VisitStatusEnum.CANCELLED:
			return StatusEnum.error;
		default:
			return "";
	}
}

export function getAppointmentTypeColor(appointmentType: string) {
	switch (appointmentType) {
		case AppointmentTypeEnum.WALK_IN:
			return StatusEnum.neutral;
		case AppointmentTypeEnum.FOLLOW_UP:
			return StatusEnum.cyan;
		case AppointmentTypeEnum.CONSULT:
			return StatusEnum.primary;
		case AppointmentTypeEnum.TRANSFER:
			return StatusEnum.danger;
		default:
			return "";
	}
}

export function getVisitStatusColor(visitStatus: string) {
	switch (visitStatus) {
		case VisitStatusEnum.COMPLETED:
			return StatusEnum.cyan;
		case VisitStatusEnum.CANCELLED:
			return StatusEnum.error;
		case VisitStatusEnum.PENDING:
			return StatusEnum.error;
		case VisitStatusEnum.IN_PROGRESS:
			return StatusEnum.primary;
		case VisitStatusEnum.WAITING_COMPLETE:
			return StatusEnum.danger;
		default:
			return "";
	}
}

export const dateClassFormatter = (curMonthSchedule: ScheduleAppointmentViewModal[] = []): (date: Date) => MatCalendarCellCssClasses => {
  return (date: Date): MatCalendarCellCssClasses => {
    const curDate = formatDate(date);

    const curDateSlots = curMonthSchedule.filter(row => isSame(row.service_date, curDate));

    if(!curDateSlots.length) return [];

    const classes: string[] = [];

    if(curDateSlots.some(row => row.is_holiday === 1)) {
      classes.push("status-indicator-success");
    }
    
    if(curDateSlots.every(row => {
      const bookedPatients = sumBy(row.booked_patient, item => item.count);
      const totalAllowedPatients = getNumberOfSlots(row.start_time, row.end_time, getNumberFromString(row.slot_duration.name as string) ?? 0) * (row?.allowed_patients ?? 0);
      
      return totalAllowedPatients == bookedPatients && bookedPatients > 0
    })) {
      // Full Limit
      const alertClass = "status-indicator-error" + (classes.length ? "-secondary" : "");
      classes.push(alertClass);
    } else if(curDateSlots.every(row => {
        const bookedPatients = sumBy(row.booked_patient, item => item.count);
        const totalAllowedPatients = getNumberOfSlots(row.start_time, row.end_time, getNumberFromString(row.slot_duration.name as string) ?? 0) * (row?.allowed_patients ?? 0);

        return bookedPatients > totalAllowedPatients && bookedPatients > 0
      })) {
      // Overbooked
      const alertClass = "status-indicator-danger" + (classes.length ? "-secondary" : "");
      classes.push(alertClass);
    }

    return classes;
  };
};

export const holidayDateClassFormatter = (
	curMonthHolidays: HolidayViewModel[] = []
): ((date: Date) => MatCalendarCellCssClasses) => {
	return (date: Date): MatCalendarCellCssClasses => {
		const curDate = formatDate(date);

		const isDateInRange = (start: string, end: string) => {
			return curDate >= start && curDate <= end;
		};

		const classes: string[] = [];

		for (const holiday of curMonthHolidays) {
			const startDate = formatDate(holiday.holidayStartDate);
			const endDate = holiday.isPeriodDate ? formatDate(holiday.holidayEndDate) : null;

			if (
				(holiday.isPeriodDate && endDate && isDateInRange(startDate, endDate)) ||
				(!holiday.isPeriodDate && curDate === startDate)
			) {
				classes.push("status-indicator-success");
				break;
			}
		}

		return classes;
	};
};