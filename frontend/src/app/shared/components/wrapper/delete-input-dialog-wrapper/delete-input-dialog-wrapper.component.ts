import { Component, Inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { FormControl } from "@angular/forms";
import { Observable, finalize } from "rxjs";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { TranslocoModule } from "@jsverse/transloco";

@Component({
	selector: "app-delete-input-dialog-wrapper",
	standalone: true,
	imports: [
		CommonModule,
		DialogComponent,
		TranslocoModule,
		InputTextareaComponent,
		ButtonComponent,
		IconComponent,
		MatDialogModule
	],
	templateUrl: "./delete-input-dialog-wrapper.component.html",
	styleUrl: "./delete-input-dialog-wrapper.component.scss"
})
export class DeleteInputDialogWrapperComponent extends BaseComponent {
	public isDeleting: boolean;

	constructor(
		private matDialogRef: MatDialogRef<DeleteInputDialogWrapperComponent>,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
      title: Observable<string> | null;
			description: Observable<string> | null;
			status: StatusEnum;
			icon: string;
      iconStatus?: Status;
      reasonLabel : Observable<string> | null;
			reasonControl: FormControl;
			requiredErrorMessage: string;
			deleteActionCallback: () => Observable<any>;
			successMessage: string;   
      closeBtnText?: string;
			cancelButtonConfig?: {
        cancelBtnColor?: Status;
				cancelBtnText: string;
				showCancelBtnIcon: boolean;
				cancelBtnIcon: string;
			}
		}
	) {
		super();
	}

	public onDeleteClicked() {
		if (this.data.reasonControl.invalid) {
			this.data.reasonControl.markAllAsTouched();
			return;
		}
		this.isDeleting = true;
		this.data
			.deleteActionCallback()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDeleting = false))
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(this.data.successMessage);
					this.matDialogRef.close(response || true);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
