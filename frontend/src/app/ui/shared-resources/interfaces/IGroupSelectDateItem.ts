import { Observable } from "rxjs";

export interface IGroupSelectDateItem {
	label$?: Observable<string>;
	placeholder$?: Observable<string>;
	dateRangePlaceholder?: {
		startDate$: Observable<string>;
		endDate$: Observable<string>;
	};
	minDate?: string | null;
	maxDate?: string | null;
	type: "date" | "date-range";
	isInline?: boolean;
}
