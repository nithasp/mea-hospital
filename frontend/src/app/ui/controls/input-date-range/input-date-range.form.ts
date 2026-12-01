import { FormControl } from "@angular/forms";

interface IInputDateRangeForm {
	begin: FormControl<string | Date | null> | string | Date | null;
	end: FormControl<string | Date | null> | string | Date | null;
}

export class InputDateRangeForm implements IInputDateRangeForm {
	begin = new FormControl<string | Date | null>(null);
	end = new FormControl<string | Date | null>(null);
}

export class InputDateRangeFormModel implements IInputDateRangeForm {
	begin: string | Date | null;
	end: string | Date | null;
}
