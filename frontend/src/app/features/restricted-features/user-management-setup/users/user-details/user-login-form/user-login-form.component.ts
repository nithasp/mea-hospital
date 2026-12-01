import { map } from "rxjs/operators";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { AbstractControl, FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ResetPasswordDialogComponent } from "@shared/components/feature/reset-password-dialog/reset-password-dialog.component";
import { MODAL_WIDTH_XS } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { UsernameTypesEnum } from "@shared/enums/username-types.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { UserLoginDetailsForm, UserLoginDetailsFormModel } from "@shared/models/forms/app-user.form";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Component({
	selector: "app-user-login-form",
	templateUrl: "./user-login-form.component.html",
	styleUrls: ["./user-login-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class UserLoginFormComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() userDetails?: AppUserViewModel;
	@Input() isEditMode: boolean = false;
	@Input() staffDetails: StaffBasicInfoViewModel = {} as StaffBasicInfoViewModel;

	loginDetailsFormGroup: FormGroup<UserLoginDetailsForm>;

	radioUsernameType: IRadio[] = [];

	showPassword = true;
	showConfirmPassword = true;
	passwordIsValid = false;
	isPasswordStrengthVisible = false;

	usernameTypesEnum = UsernameTypesEnum;

	constructor(
		private fb: FormBuilder,
		private masterDataService: MasterDataService,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["staffDetails"] && !changes["staffDetails"].firstChange && this.loginDetailsFormGroup) {
			this.loginDetailsFormGroup.patchValue({
				email: this.staffDetails.contactDetails?.email,
				staffId: this.staffDetails.staffId
			});
			if (!this.userDetails) this.setUsernameRadio();
		}
	}

	ngOnInit(): void {
		this.initializeForm();
		this.getUsernameTypes();
	}

	initializeForm() {
		if (!this.loginDetailsFormGroup) {
			this.loginDetailsFormGroup = this.fb.group<UserLoginDetailsForm>(new UserLoginDetailsForm());
		}
		this.loginDetailsFormGroup.controls.custom.disable();
		if (this.userDetails) {
			this.loginDetailsFormGroup.patchValue(UserLoginDetailsFormModel.mapFromViewModel(this.userDetails));
		} else {
			this.loginDetailsFormGroup.addValidators(this.matchPassword);
		}
	}

	private getUsernameTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.USERNAME_TYPES)
			.pipe(
				this.pickFirstOrUntil(),
				map(response => response.items)
			)
			.subscribe({
				next: response => {
					this.radioUsernameType = response.map(type => getRadioButtonInfoFromMasterData(type));

					if (!this.userDetails) this.setUsernameRadio();
				}
			});
	}

	passwordValid(event: boolean) {
		this.passwordIsValid = event;
	}

	setUsernameRadio() {
		this.radioUsernameType.forEach(radioType => {
			if (radioType.label === UsernameTypesEnum.EMAIL_ADDRESS) {
				const email = this.loginDetailsFormGroup.controls.email.value;
				radioType.isDisabled = !email;
				radioType.description = email;
			} else if (radioType.label === UsernameTypesEnum.STAFF_ID) {
				const staffId = this.loginDetailsFormGroup.controls.staffId.value;
				radioType.isDisabled = !staffId;
				radioType.description = staffId;
				this.loginDetailsFormGroup.controls.usernameType.patchValue(radioType.value);
				this.loginDetailsFormGroup.controls.username.patchValue(staffId);
			}
		});
	}

	onResetPassword(userDetails: AppUserViewModel) {
		const dialogRef = this.matDialog.open(ResetPasswordDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_XS,
			panelClass: "reset-password-overflow",
			data: {
				userDetails: userDetails,
				isPasswordReset: true
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						const message = this.translocoService.translate("Password Reset Successfully", {}, "userManagementSetup");
						this.utilityService.showSnackBarCloseLabel(message);
					}
				}
			});
	}

	matchPassword(control: AbstractControl) {
		const password = control.get("password")?.value;
		const confirmPassword = control.get("confirmPassword")?.value;
		if (password && confirmPassword) {
			control.get("confirmPassword")?.setErrors(password !== confirmPassword ? { passwordMisMatch: true } : null);
		}
		return null;
	}

	usernameSelectionChange($event: number) {
		this.radioUsernameType.forEach(radioType => {
			if (radioType.value === $event) {
				if (radioType.label === UsernameTypesEnum.EMAIL_ADDRESS || radioType.label === UsernameTypesEnum.STAFF_ID) {
					radioType.label === UsernameTypesEnum.EMAIL_ADDRESS
						? this.loginDetailsFormGroup.controls.username.patchValue(this.loginDetailsFormGroup.controls.email.value)
						: this.loginDetailsFormGroup.controls.username.patchValue(
								this.loginDetailsFormGroup.controls.staffId.value
						  );
					this.loginDetailsFormGroup.controls.custom.reset();
					this.loginDetailsFormGroup.controls.custom.disable();
					return;
				} else {
					this.loginDetailsFormGroup.controls.custom.enable();
				}
			}
		});
	}
}
