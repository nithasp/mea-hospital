import { Observable } from "rxjs";

export interface IStepperStep {
	step: number | string;
	stepLabel$: Observable<string>;
	isActive?: boolean;
	isCompleted?: boolean;
	isDisabled?: boolean;
	url?: string;
	id?: string;
}
