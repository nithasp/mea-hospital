import { FormControl } from "@angular/forms";

export interface IAge {
	year: FormControl<number | null> | number | null;
	month: FormControl<number | null> | number | null;
	days: FormControl<number | null> | number | null;
}

export class AgeForm implements IAge {
	year = new FormControl<number | null>(0);
	month = new FormControl<number | null>(0);
	days = new FormControl<number | null>(0);
}

export class Age implements IAge {
	constructor(public year: number | null, public month: number | null, public days: number | null) {}
}
