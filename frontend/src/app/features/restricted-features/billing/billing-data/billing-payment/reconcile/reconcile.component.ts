import { HttpErrorResponse } from "@angular/common/http";
import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LoginForm } from "@shared/models/forms/login.form";
import { LoginPayload } from "@shared/models/payload/login.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";

@Component({
	selector: "app-reconcile",
	templateUrl: "./reconcile.component.html",
	styleUrls: ["./reconcile.component.scss"]
})
export class ReconcileComponent extends BaseComponent implements OnInit {
	public loginForm: FormGroup<LoginForm>;
	public showPassword = true;
	public isSubmitting = false;
	public errorMessage: string | null;
	public currentUser: AppUserViewModel;
	public isReconcile: boolean;

	public reconcileReason = new FormControl("", Validators.required);

	constructor(
		private matDialogRef: MatDialogRef<ReconcileComponent>,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private authServices: AuthenticationService,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			bill_payment_id: number;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.loginForm = this.fb.group<LoginForm>(new LoginForm());
		this.currentUser = this.authServices.currentUser;
		this.currentUser.teamsIds.map(teamsDetails => {
			this.isReconcile = !!teamsDetails.role.find(roleDetails => roleDetails.reconcileBill);
		});
	}
	public onClose(isSucess: boolean = false) {
		this.matDialogRef.close(isSucess);
	}

	public onConfirmReconcile() {
		if (this.reconcileReason.invalid || this.loginForm.invalid) {
			return;
		}
		if (!this.isReconcile) {
			this.handleLogin();
		} else {
			this.sendReconcileReason();
		}
	}

	public handleLogin() {
		const payload = LoginPayload.mapFromFormModel(this.loginForm.getRawValue());
		this._bilingDataWrapperService
			.reconcileValidation(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					let isReconcile: boolean = false;
					res.teams.forEach(team => {
						if (!isReconcile) {
							let reconcileList = team.attachedRoles.map(role => role.reconcileBill);
							isReconcile = reconcileList.includes(true);
						}
					});
					if (isReconcile) {
						this.sendReconcileReason();
					} else {
						const message = this.translocoService.translate("this_user_have_no_access_to_reconcile", {}, "billing");
						this.utilityService.displayErrorSnackbarWithMessage(message);
					}
				},
				error: (error: HttpErrorResponse) => {
					this.isSubmitting = false;
					this.errorMessage = this.utilityService.getFirstErrorMessage(error, "Something went wrong");
					this.loginForm.controls.username.reset();
				}
			});
	}

	public sendReconcileReason() {
		const payload = {
			bill_id: this.data.bill_payment_id,
			reason: this.reconcileReason.value ?? ""
		};
		this._bilingDataWrapperService
			.reconcileBillPayment(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("reconcile_successfully", {}, "billing");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.onClose(true);
				},
				error: (error: HttpErrorResponse) => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}
}
