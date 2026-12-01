import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
  selector: 'app-release-bed-dialog',
	standalone: true,
	imports: [CommonModule, DialogComponent, ButtonComponent, IconComponent, MatDialogModule, TranslocoModule],
	templateUrl: './release-bed-dialog.component.html',
  styleUrls: ['./release-bed-dialog.component.scss']
})
export class ReleaseBedDialogComponent extends BaseComponent {
	isDeleting: boolean = false;
	HOLD:string = 'Back to hold';

	constructor(
		private matDialogRef: MatDialogRef<ReleaseBedDialogComponent>,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			description: Observable<string> | null;
			status: StatusEnum;
			title: Observable<string> | null;
			icon: string;
			deleteActionCallback: () => Observable<any>;
			successMsg: string;
			confirmText?: string;
		}
	) {
		super();
	}

	onClicked() {
		this.isDeleting = true;
		this.data
			.deleteActionCallback()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDeleting = false))
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(this.data.successMsg);
					this.matDialogRef.close(response || true);
				},
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onClose(){
		this.matDialogRef.close(false)
	  }
}
