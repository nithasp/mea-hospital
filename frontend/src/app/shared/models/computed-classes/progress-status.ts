import { Observable } from "rxjs";

export class ProgressStatusState {
	processedOrdersCount: number;
	totalOrdersCount: number;
	processedOrderResponses: Array<any>;
	hasError: boolean;

	constructor(data: ProgressStatus[]) {
		this.processedOrdersCount = 0;
		this.totalOrdersCount = data?.length || 0;
		this.processedOrderResponses = [];
		this.hasError = false;
	}
}

export class ProgressStatusHandler<R> {
	state: ProgressStatusState;
	items: Array<Observable<R | null>>;
}

export class ProgressStatus {
	isSaving: boolean;
	isSaved: boolean | null;
	errorMessage: string | null;
	isDeleted: boolean | null;
}
