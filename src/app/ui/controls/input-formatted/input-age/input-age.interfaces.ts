import { Observable } from "rxjs";

interface IAgeAttributes {
	Placeholder$: Observable<string>;
	AriaLabel$: Observable<string>;
}

export interface IInputAgeConfig {
	year: IAgeAttributes;
	month: IAgeAttributes;
	days: IAgeAttributes;
	setStartDate?: boolean;
}
