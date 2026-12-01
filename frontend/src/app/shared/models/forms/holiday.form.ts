import { FormControl, Validators } from "@angular/forms";
import { isSameDay } from "@shared/functions/date.functions";
import { HolidayViewModel } from "@shared/models/view/holiday.view";

interface IHolidayForm {
	holidayName: FormControl<string | null> | string | null;
	holidayLocalName: FormControl<string | null> | string | null;
	isPeriodDate: FormControl<boolean> | boolean;
	status: FormControl<boolean> | boolean;
	date: FormControl<string | null> | string | null;
	startDate: FormControl<string | null> | string | null;
	endDate: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	institution: FormControl<string[] | null> | string[] | null;
}

export class HolidayFormModel implements IHolidayForm {
	holidayName = new FormControl("", [Validators.required]);
	holidayLocalName = new FormControl("");
	isPeriodDate = new FormControl(false, { nonNullable: true });
	isAnnualRecurring = new FormControl(false, { nonNullable: true });
	status = new FormControl(true, { nonNullable: true });
	date = new FormControl("");
	startDate = new FormControl("");
	endDate = new FormControl("");
	note = new FormControl("");
	institution = new FormControl([] as string[], [Validators.required]);
}

export class HolidayFormDataModel implements IHolidayForm {
	holidayName: string | null;
	holidayLocalName: string | null;
	isPeriodDate: boolean;
	isAnnualRecurring: boolean;
	status: boolean;
	date: string | null;
	startDate: string | null;
	endDate: string | null;
	note: string | null;
	institution: string[];

	static mapFormViewModel(viewData: HolidayViewModel): HolidayFormDataModel {
		const formData = new HolidayFormDataModel();
		formData.holidayName = viewData.holidayName as string;
		formData.holidayLocalName = viewData.holidayNameLocal as string;
		formData.isPeriodDate = !isSameDay(viewData.holidayStartDate, viewData.holidayEndDate);
		formData.isAnnualRecurring = viewData.isAnnualRecurring;
		formData.status = viewData.status;
		formData.date = viewData.holidayDate as string;
		formData.startDate = viewData.holidayStartDate as string;
		formData.endDate = viewData.holidayEndDate as string;
		formData.note = viewData.note as string;
		formData.institution = (viewData.institutionChipData.map(i => i.id) as string[]) || [];
		return formData;
	}
}
