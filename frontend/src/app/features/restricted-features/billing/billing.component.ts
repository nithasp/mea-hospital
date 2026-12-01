import { Component } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH } from "@shared/constants/utility";

import { DepositDialogComponent } from "./deposit-dialog/deposit-dialog.component";

@Component({
	selector: "app-billing",
	templateUrl: "./billing.component.html",
	styleUrls: ["./billing.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "pharmacy" }]
})
export class BillingComponent extends BaseComponent {
	constructor(private matDialog: MatDialog) {
		super();
	}

	public openDepositDialog() {
		const dialogRef = this.matDialog.open(DepositDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					if (res) {
					}
				}
			});
	}
}
