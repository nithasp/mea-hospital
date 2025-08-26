import { Observable, of, switchMap, tap } from "rxjs";
import { TabChangeConfirmationDialogComponent } from "src/app/features/restricted-features/corporate-management/catalog-master/shared/tab-change-confirmation-dialog/tab-change-confirmation-dialog.component";

import { Injectable } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";

export interface IConfirmationGuard {
	isSaved: boolean;
	icon: string;
	title: string;
	description: string;
	saveButtonIcon: string;
	customCondition$?: Observable<any>;

	hasChanges(): boolean;
	saveChanges(): void | Observable<any>;
  discardChanges?(): void;
}

@Injectable()
export class ConfirmationGuard {
	component: IConfirmationGuard;

	constructor(private dialog: MatDialog) {}

	canDeactivate(component: IConfirmationGuard): true | Observable<boolean> {
		const actualComponent = this.component ?? component;

		if (!actualComponent) return of(true);

		const hasChanges = actualComponent?.hasChanges() ?? false;
		const isSaved = actualComponent?.isSaved ?? false;

		if (actualComponent?.customCondition$) {
			return actualComponent.customCondition$;
		}

		if (actualComponent && !hasChanges && !isSaved) {
			const dialogRef = this.dialog.open(TabChangeConfirmationDialogComponent, {
				autoFocus: false,
				data: {
					icon: actualComponent.icon,
					title: actualComponent.title,
					description: actualComponent.description,
					saveButtonIcon: actualComponent.saveButtonIcon
				}
			});

			return dialogRef.afterClosed().pipe(
				switchMap(response => {
					if ((actualComponent as any)?.catalogMasterStateService) {
						(actualComponent as any).catalogMasterStateService.setRouteChangeable(false);

						if (response) {
							(actualComponent as any).catalogMasterStateService.setSaveTriggered(true);
						} else {
							(actualComponent as any).catalogMasterStateService.setSaveTriggered(false);
						}
						return of(true);
					} else {
						if (isSaved) {
							return of(true);
						} else {
							if (response) {
								return actualComponent?.saveChanges() ?? of(false);
							} else {
                if(actualComponent.discardChanges) actualComponent.discardChanges()
								return of(true);
							}
						}
					}
				})
			);
		}
		return true;
	}
}
