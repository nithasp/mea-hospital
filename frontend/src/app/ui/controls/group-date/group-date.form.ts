import { FormControl } from "@angular/forms";
import { InputDateRangeFormModel } from "@ui/controls/input-date-range/input-date-range.form";

interface IGroupDateForm {
	selectedItemId: FormControl<string | number | boolean | null> | string | number | boolean | null;
	selectedDate: FormControl<string | null> | string | null;
	selectedDateRange: FormControl<InputDateRangeFormModel | null> | InputDateRangeFormModel | null;
}

export class GroupDateForm implements IGroupDateForm {
	selectedItemId = new FormControl<string | number | boolean | null>(null);
	selectedDate = new FormControl<string | null>(null);
	selectedDateRange = new FormControl<InputDateRangeFormModel | null>(null);
}

export class GroupDateFormModel implements IGroupDateForm {
	selectedItemId: string | number | boolean | null;
	selectedDate: string | null;
	selectedDateRange: InputDateRangeFormModel | null;
}
