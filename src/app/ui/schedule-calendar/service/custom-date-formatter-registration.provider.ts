import { CalendarDateFormatter, DateFormatterParams } from "angular-calendar";

import { formatDate } from "@angular/common";
import { Injectable } from "@angular/core";

@Injectable()
export class CustomDateFormatterRegistration extends CalendarDateFormatter {
	public override dayViewHour({ date, locale = "en" }: DateFormatterParams): string {
		return formatDate(date, "HH:mm", locale);
	}

	public override weekViewHour({ date, locale = "en" }: DateFormatterParams): string {
		return formatDate(date, "HH:mm", locale);
	}
}
