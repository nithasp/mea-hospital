import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StopPropagationDirective } from "@shared/directives/stop-propagation.directive";
import { CreateNewPasswordForm } from "@shared/models/forms/app-user.form";
import { confirmPasswordValidator } from "@shared/validators/confirm-password-validator";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PasswordStrengthCheckComponent } from "@ui/password-strength-check/password-strength-check.component";

@Component({
	selector: "app-create-password",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		InputTextComponent,
		PasswordStrengthCheckComponent,
		IconComponent,
		StopPropagationDirective,
		AvatarComponent,
		ChipSetComponent
	],
	templateUrl: "./create-password.component.html",
	styleUrls: ["./create-password.component.scss"]
})
export class CreatePasswordComponent extends BaseComponent implements OnInit {
	isSubmitting: boolean;
	showPassword: boolean;
	isPasswordStrengthVisible: boolean;
	showConfirmPassword: boolean;
	createPasswordForm: FormGroup<CreateNewPasswordForm>;

	constructor(private formBuilder: FormBuilder, private activatedRoute: ActivatedRoute) {
		super();
	}

	ngOnInit() {
		this.initForm();
		const token = this.activatedRoute.snapshot.params["token"];
	}

	initForm() {
		this.createPasswordForm = this.formBuilder.group<CreateNewPasswordForm>(new CreateNewPasswordForm(), {
			validators: confirmPasswordValidator("password", "confirmPassword")
		});
	}

	onSubmit() {
		if (this.createPasswordForm.invalid) {
			return;
		}
	}
}
