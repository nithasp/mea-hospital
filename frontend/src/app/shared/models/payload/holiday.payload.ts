import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { HolidayFormDataModel } from "@shared/models/forms/holiday.form";
import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";

export class HolidayPayload {
	id: string;
	organizationIdUlid: string;
	title: string;
	title_th: string;
	startDate: string;
	note: string;
	endDate: string;
	holidayStatus: string;
	locations: IDeletableEntity<string, string>;
	isAnnualRecurring: boolean;

	static mapForPayload(formData: HolidayFormDataModel) {
		const payload = new HolidayPayload();
		payload.title = formData.holidayName as string;
		payload.title_th = formData.holidayLocalName as string;
		payload.isAnnualRecurring = formData.isAnnualRecurring;
		if (formData.isPeriodDate) {
			payload.startDate = getUTCStartOfDay(formData.startDate as string);
			payload.endDate = getUTCEndOfDay(formData.endDate as string);
		} else {
			payload.startDate = getUTCStartOfDay(formData.startDate as string);
			payload.endDate = getUTCStartOfDay(formData.startDate as string);
		}
		payload.note = formData.note as string;
		return payload;
	}
}
