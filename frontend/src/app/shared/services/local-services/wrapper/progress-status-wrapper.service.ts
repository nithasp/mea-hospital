import { Observable, of, Subject, tap } from "rxjs";
import { catchError, finalize, take, takeUntil } from "rxjs/operators";

import { Injectable } from "@angular/core";
import {
	ProgressStatus,
	ProgressStatusHandler,
	ProgressStatusState
} from "@shared/models/computed-classes/progress-status";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Injectable()
export class ProgressStatusWrapperService {
	constructor(private utilityService: UtilityService) {}

	getProgressStatusObservables<R>(
		data: ProgressStatus[],
		callbackFn: (item: ProgressStatus) => Observable<R>,
		unsubscribe$: Subject<void>
	): ProgressStatusHandler<R> {
		const obs$: Array<Observable<R | null>> = [];
		const handler = new ProgressStatusState(data);
		data.forEach(item => {
			item.isSaving = true;
			item.isSaved = false;
			item.errorMessage = null;
			let innerObs$ = callbackFn(item).pipe(
				take(1),
				takeUntil(unsubscribe$),
				finalize(() => {
					item.isSaving = false;
					handler.processedOrdersCount += 1;
				}),
				tap(response => {
					if (response) {
						item.isSaved = true;
						handler.processedOrderResponses.push(response);
					}
				}),
				catchError(error => {
					if (!!error && !!error.error && error.error.code === 503) {
						item.isSaved = false;
					} else {
						item.isSaved = null;
					}
					item.errorMessage = this.utilityService.getFirstErrorMessage(error, "Internal Server Error");
					/*if (data.length === 1) {
            this.utilityService.displayErrorSnackbar(error);
          }*/
					handler.hasError = true;
					return of(null);
				})
			);
			obs$.push(innerObs$);
		});
		return { state: handler, items: obs$ };
	}
}
