import { HolidayFormDataModel } from "@shared/models/forms/holiday.form";
import { formatDate, getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";

export class HolidayStatusPayload {
	start_date: string;
	end_date: string;
	active: boolean;


  static mapForPayload(formData: HolidayFormDataModel){
    const payload = new HolidayStatusPayload();
    if (formData.isPeriodDate) {
			payload.start_date = formatDate(formData.startDate as string);
			payload.end_date = formatDate(formData.endDate as string);
		} else {
			payload.start_date = formatDate(formData.startDate as string);
			payload.end_date = formatDate(formData.startDate as string);
		}
    payload.active = formData.status as boolean;
    return payload;
  }
}
