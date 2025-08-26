import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { AbstractControl, FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ResetPasswordForm, ResetPasswordFormModel } from "@shared/models/forms/app-user.form";
import { ResetPasswordPayload } from "@shared/models/payload/app-user.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppUserHttpService } from "@shared/services/local-services/http/app-user-http.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { PasswordStrengthCheckComponent } from "@ui/password-strength-check/password-strength-check.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-reset-password-dialog",
	standalone: true,
	templateUrl: "./reset-password-dialog.component.html",
	imports: [
		InputTextComponent,
		PasswordStrengthCheckComponent,
		InputCheckboxComponent,
		ButtonComponent,
		DialogComponent,
		MatDialogModule,
		CommonModule,
		TranslocoModule,
    IconComponent,
	],
	providers: [AppUserWrapperService, AppUserHttpService],
	styleUrls: ["./reset-password-dialog.component.scss"]
})
export class ResetPasswordDialogComponent extends BaseComponent implements OnInit {
	resetPasswordFormGroup: FormGroup<ResetPasswordForm>;
	isPasswordStrengthVisible = false;
	passwordIsValid = false;
  showPassword: boolean = true;
	showConfirmPassword: boolean = true;

	constructor(
		private formBuilder: FormBuilder,
		private appUserWrapperService: AppUserWrapperService,
		private dialogRef: MatDialogRef<ResetPasswordDialogComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			userDetails: AppUserViewModel;
			isPasswordReset: boolean;
		},
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
	}

	resetPassword() {
		this.resetPasswordFormGroup.markAllAsTouched();
		if (this.resetPasswordFormGroup.invalid) {
			this.utilityService.scrollToError();
			return;
		}

		this.appUserWrapperService
			.resetPassword(
				this.data.userDetails.idUlid,
				ResetPasswordPayload.mapFromFormModel(
					this.resetPasswordFormGroup.value as ResetPasswordFormModel,
					!this.data.isPasswordReset
				)
			)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.dialogRef.close(response);
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	initializeForm() {
		this.resetPasswordFormGroup = this.formBuilder.group<ResetPasswordForm>(new ResetPasswordForm());
		this.resetPasswordFormGroup.addValidators(this.matchPassword);
	}

	passwordValid(event: boolean) {
		this.passwordIsValid = event;
	}

	matchPassword(control: AbstractControl) {
		const password = control.get("newPassword")?.value;
		const confirmPassword = control.get("confirmNewPassword")?.value;
		if (password && confirmPassword) {
			control.get("confirmNewPassword")?.setErrors(password !== confirmPassword ? { passwordMisMatch: true } : null);
		}
		return null;
	}
}
