import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { Component, Inject } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ButtonVariant } from "@ui/button/button.type";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { InputTextareaComponent } from "../../../../ui/controls/input-textarea/input-textarea.component";

@Component({
	selector: "app-dialog-wrapper",
	standalone: true,
	imports: [
		CommonModule,
		DialogComponent,
		ButtonComponent,
		IconComponent,
		MatDialogModule,
		TranslocoModule,
		InputTextareaComponent
	],
	templateUrl: "./delete-dialog-wrapper.component.html",
	styleUrls: ["./delete-dialog-wrapper.component.scss"]
})
export class DeleteDialogWrapperComponent extends BaseComponent {
	isDeleting: boolean = false;
	inputWithValue = new FormControl("", [Validators.required]);

	constructor(
		private matDialogRef: MatDialogRef<DeleteDialogWrapperComponent>,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			description: Observable<string> | null;
			status: StatusEnum;
			title: Observable<string> | null;
			icon: string;
      iconStatus?: Status;
			isNoCallBack: boolean;
			deleteActionCallback: (reason: string) => Observable<any>;
			successMsg: string;
			errorMsg?: string;
			confirmText?: string;
			isNote?: boolean;
			notes?: string;
      showConfirmIcon?: boolean,
			confirmIcon?: string;
      confirmColorBtn ?: Status;
      confirmBtnType ?: string;
			cancelConfig: {
				haveCancelIcon?: boolean;
				cancelText?: string;
				cancelVariantbth?: ButtonVariant;
				cancelColorbtn?: Status;
			};
      inverseBtn?: boolean;
		}
	) {
		super();
		if (this.data.isNote) this.inputWithValue.setValue(this.data?.notes as string);
	}

	onDeleteClicked() {
		if (!this.data.isNoCallBack) {
			this.isDeleting = true;
			this.data
				.deleteActionCallback(this.inputWithValue.value ?? "")
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isDeleting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel(this.data.successMsg);
						this.matDialogRef.close(response || true);
					},
					error: err => {
						if (this.data.errorMsg) {
							this.utilityService.showSnackBarCloseLabel(this.data.errorMsg);
						} else {
							this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
						}
					}
				});
		} else {
			if (this.data?.isNote) {
				if (this.inputWithValue.invalid) return this.utilityService.scrollToError();
				this.matDialogRef.close({ note: this.inputWithValue.value, isNote: this.data?.isNote });
			} else {
				this.matDialogRef.close(true);
			}
		}
	}
}
