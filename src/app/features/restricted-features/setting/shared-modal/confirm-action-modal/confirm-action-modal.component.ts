import { finalize, Observable } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, Inject } from "@angular/core";
import { ThemePalette } from "@angular/material/core";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-confirm-action-modal",
	standalone: true,
	imports: [CommonModule, DialogComponent, ButtonComponent, MatDialogModule, IconComponent, TranslocoModule],
	templateUrl: "./confirm-action-modal.component.html",
	styleUrls: ["./confirm-action-modal.component.scss"]
})
export class ConfirmActionModalComponent extends BaseComponent {
	isLoading: boolean = false;
	confirmButton = {
		text: this.data.confirmButton.text,
		icon: this.data.confirmButton.icon,
		color: this.data.confirmButton.color
	};

	constructor(
		private matDialogRef: MatDialogRef<ConfirmActionModalComponent>,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			description: Observable<string> | null;
			status: StatusEnum;
			title: Observable<string> | null;
			icon: string;
			confirmActionCallback?: () => Observable<any>;
			successMsg?: string;
			confirmButton: {
				text: string;
				icon: string;
				color: ThemePalette;
			};
		}
	) {
		super();
	}

	onConfirmClicked() {
		if (this.data.confirmActionCallback) {
			this.isLoading = true;
			this.data
				.confirmActionCallback()
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						if (this.data.successMsg) this.utilityService.showSnackBarCloseLabel(this.data.successMsg);
						this.matDialogRef.close(response || true);
					}
				});
		} else {
			this.matDialogRef.close(true);
		}
	}
}
