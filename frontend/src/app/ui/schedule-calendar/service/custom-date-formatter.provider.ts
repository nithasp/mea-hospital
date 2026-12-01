import { CalendarDateFormatter, DateFormatterParams } from "angular-calendar";

import { Injectable } from "@angular/core";
import { formatDateTime } from "@shared/functions";

@Injectable()
export class CustomDateFormatter extends CalendarDateFormatter {
	// you can override any of the methods defined in the parent class

	public override dayViewHour({ date, locale = "en" }: DateFormatterParams): string {
		return formatDateTime(date, "HH:mm");
	}

	public override weekViewHour({ date, locale = "en" }: DateFormatterParams): string {
		return formatDateTime(date, "HH:mm");
	}
}
