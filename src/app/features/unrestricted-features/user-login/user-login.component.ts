import { EMPTY } from "rxjs";
import { finalize, switchMap } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { HttpErrorResponse } from "@angular/common/http";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, FormGroupDirective, ReactiveFormsModule } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { Router, RouterLink } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ResetPasswordDialogComponent } from "@shared/components/feature/reset-password-dialog/reset-password-dialog.component";
import {
	STORAGE_KEY_CURRENT_URL,
	STORAGE_KEY_JWT_TOKEN,
	STORAGE_KEY_USER_PREFERENCES
} from "@shared/constants/storage-keys";
import { MODAL_WIDTH_XS } from "@shared/constants/utility";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { getLocalStorageItem, removeLocalStorageItem, setLocalStorageItem } from "@shared/functions/storage.functions";
import { LoginForm, LoginFormModel } from "@shared/models/forms/login.form";
import { IAppUser } from "@shared/models/interfaces/http/IAppUser";
import { LoggedInUserLocationPayload } from "@shared/models/payload/logged-in-user-location.payload";
import { LoginPayload } from "@shared/models/payload/login.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-user-login",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		MatProgressSpinnerModule,
		InputTextComponent,
		ButtonComponent,
		IconComponent,
		FlagComponent,
		RouterLink
	],
	templateUrl: "./user-login.component.html",
	styleUrls: ["./user-login.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userLogin" }]
})
export class UserLoginComponent extends BaseComponent implements OnInit {
	loginForm: FormGroup<LoginForm>;
	errorMessage: string | null;
	showPassword = true;
	isSubmitting = false;

	currentYear = new Date().getFullYear();

	constructor(
		private router: Router,
		private fb: FormBuilder,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	initializeForm() {
		this.loginForm = this.fb.group<LoginForm>(new LoginForm());
	}

	handleLogin(formGroupDirective: FormGroupDirective) {
		this.errorMessage = null;
		this.loginForm.markAllAsTouched();
		if (this.loginForm.invalid) {
			return;
		}
		this.isSubmitting = true;
		const payload = LoginPayload.mapFromFormModel(this.loginForm.value as LoginFormModel);
		this.authenticationService
			.loginUser(payload)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					return this.authenticationService.setupTokenAndUser(response);
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: (appUser: IAppUser) => {
					if (appUser.idUlid !== this.authenticationService.userId) {
						this.authenticationService.userId = appUser.idUlid;
						removeLocalStorageItem(STORAGE_KEY_CURRENT_URL);
					}
					if (appUser.changeSecretKeyAfterFirstLogin) {
						const currentUrl = getLocalStorageItem(STORAGE_KEY_CURRENT_URL);
						this.router.navigateByUrl(currentUrl || this.authenticationService.defaultURL).then(() => {
							this.openSetPasswordDialog(AppUserViewModel.mapFromHttpModel(appUser));
						});
					} else if (appUser.preferredLocationStatus) {
						const payload: LoggedInUserLocationPayload = {
							idUlid: appUser.loginLocation?.idUlid,
							msoIdUlid: appUser.preferredLoginLocation.msoInstitutionIdUlid,
							msoDeptIdUlid: appUser.preferredLoginLocation.msoDeptIdUlid,
							msoNurseStationIdUlid: appUser.preferredLoginLocation.msoNurseStationIdUlid,
							queueSlot: appUser.preferredLoginLocation?.queueSlot,
							stationQueueIdUlid: appUser.preferredLoginLocation?.stationQueueIdUlid
						};

						if (appUser.preferredLoginLocation?.msoType?.label === MsoTypeEnum.COMPANY) {
							payload.idUlid = null;
							payload.msoIdUlid = appUser.preferredLoginLocation.msoInstitutionIdUlid;
							payload.msoDeptIdUlid = appUser.preferredLoginLocation.msoDeptIdUlid;
							payload.msoNurseStationIdUlid = null;
							payload.queueSlot = null;
							payload.stationQueueIdUlid = null;
						}

						this.isSubmitting = true;
						this.authenticationService
							.setLoggedInUserLocation(payload)
							.pipe(
								this.pickFirstOrUntil(),
								switchMap(res => {
									return this.authenticationService.getUserPermissionBasedOnInstitution(payload.msoIdUlid);
								})
							)
							.pipe(
								this.pickFirstOrUntil(),
								finalize(() => (this.isSubmitting = false))
							)
							.subscribe({
								next: response => {
									if (
										(response?.permissions && response?.permissions.length) ||
										this.authenticationService.currentUser.isSuperAdmin
									) {
										setLocalStorageItem(
											STORAGE_KEY_USER_PREFERENCES,
											JSON.stringify({ ...payload, idUlid: response.idUlid })
										);
										const currentUrl = getLocalStorageItem(STORAGE_KEY_CURRENT_URL);
										this.router.navigateByUrl(currentUrl || this.authenticationService.defaultURL).then();
									} else {
										removeLocalStorageItem(STORAGE_KEY_JWT_TOKEN);
										const errMsg = this.translocoService.translate("no_roles_assigned_for_pref_ins", {}, "userLogin");
										this.utilityService.displayErrorSnackbarWithMessage(errMsg);
									}
								},
								error: error => {
									this.utilityService.displayErrorSnackbar(error);
								}
							});
					} else if (!getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES)) {
						this.router.navigateByUrl(`select-institution`).then();
						return;
					}
				},
				error: (error: HttpErrorResponse) => {
					this.isSubmitting = false;
					this.errorMessage = this.utilityService.getFirstErrorMessage(error, "Something went wrong");
					formGroupDirective.resetForm({
						username: this.loginForm.value.username
					});
				}
			});
	}

	openSetPasswordDialog(userDetails: AppUserViewModel) {
		const dialogRef = this.matDialog.open(ResetPasswordDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_XS,
			panelClass: "reset-password-overflow",
			data: {
				userDetails: userDetails,
				isPasswordReset: false
			}
		});
		dialogRef
			.afterClosed()
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					if (response) {
						const message = this.translocoService.translate(
							"Password Set Successfully. Please sign in with new password",
							{},
							"userLogin"
						);
						this.utilityService.showSnackBarCloseLabel(message);
						return this.authenticationService.logoutUser().pipe(
							this.pickFirstOrUntil(),
							finalize(() => {
								this.authenticationService.flushTokenAndUserInfo();
								removeLocalStorageItem(STORAGE_KEY_CURRENT_URL);
								this.router.navigate(["/login"]).then();
							})
						);
					}
					return EMPTY;
				})
			)
			.subscribe({
				next: response => {}
			});
	}

	onLoginWithSSOClicked() {}
}
