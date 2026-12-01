import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { Router } from "@angular/router";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EMAIL_PATTERN } from "@shared/constants/form-field";
import { maskEmail } from "@shared/functions/utility.functions";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@Component({
	selector: "app-forgot-password",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		LoaderContentComponent,
		ButtonComponent,
		InputTextComponent,
		ReactiveFormsModule,
		MatFormFieldModule,
		IconComponent
	],
	templateUrl: "./forgot-password.component.html",
	styleUrls: ["./forgot-password.component.scss"]
})
export class ForgotPasswordComponent extends BaseComponent {
	isSubmitting = false;
	recoveryEmailSent = false;
	enteredMaskedEmail: string;
	emailControl = new FormControl<string | null>(null, [Validators.required, Validators.pattern(EMAIL_PATTERN)]);

	constructor(private router: Router) {
		super();
	}

	onSubmit() {
		this.emailControl.markAsTouched();
		if (!this.emailControl.valid) {
			return;
		}
		this.recoveryEmailSent = true;
		this.enteredMaskedEmail = maskEmail(this.emailControl.value as string);
	}

	navigateToLogin() {
		this.router.navigate(["/login"]).then();
	}
}
