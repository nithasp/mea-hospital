import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { IConcurrencyEvent, IConcurrencyHandler } from "@shared/models/interfaces/base/IConcurrency";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SnackbarService } from "@ui/snackbar/snackbar.service";
import { SnackbarData } from "@ui/snackbar/snackbar.type";

@Injectable({
	providedIn: "root"
})
export class ConcurrencyService {
	eventHandler: Subject<IConcurrencyEvent> = new Subject<IConcurrencyEvent>();

	constructor(
		private utilityService: UtilityService,
		private snackbarService: SnackbarService,
		private translocoService: TranslocoService,
		private matDialog: MatDialog
	) {}

	showSnackBar(handler: () => void) {
		const snackbarData = SnackbarData.getAlertSnackbar();
		snackbarData.duration = 0;
		snackbarData.message$ = this.translocoService.selectTranslate(
			"The record you attempted to save was modified by another user. Please refresh the data"
		);
		snackbarData.actions = [
			{
				title$: this.translocoService.selectTranslate("Refresh"),
				callbackFn: () => {
					this.matDialog.closeAll();
					handler();
					this.snackbarService.dismiss();
				}
			}
		];
		return this.snackbarService.open(snackbarData);
	}

	handler(data: Array<IConcurrencyHandler>, unsubscribe$: Subject<void>) {
		const keyEvent = this.eventHandler.pipe(takeUntil(unsubscribe$)).subscribe(({ key, uniqueKeyForConcurrency }) => {
			if (key) {
				let t: IConcurrencyHandler | undefined;
				if (uniqueKeyForConcurrency) {
					t = data.find(value => value.scope === key && value.uniqueId === uniqueKeyForConcurrency);
				} else {
					t = data.find(value => value.scope === key);
				}
				if (t) {
					this.snackbarService.dismiss();
					const snackBar = this.showSnackBar(t.refreshDataHandler);
					keyEvent.add(() => {
						snackBar?.dismiss();
					});
				}
			}
		});
	}

	handlerForSingle(data: IConcurrencyHandler, unsubscribe$: Subject<void>) {
		const subscription = this.eventHandler
			.pipe(takeUntil(unsubscribe$))
			.subscribe(({ key, uniqueKeyForConcurrency }) => {
				if (
					key &&
					((key === data.scope && !uniqueKeyForConcurrency) ||
						(uniqueKeyForConcurrency && key === data.scope && uniqueKeyForConcurrency === data.uniqueId))
				) {
					this.snackbarService.dismiss();
					const snackBar = this.showSnackBar(data.refreshDataHandler);
					subscription.add(() => {
						snackBar?.dismiss();
					});
				}
			});
	}
}
