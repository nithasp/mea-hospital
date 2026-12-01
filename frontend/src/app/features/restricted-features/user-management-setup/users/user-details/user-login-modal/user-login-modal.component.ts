import { finalize } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UserLoginDetailsFormModel } from "@shared/models/forms/app-user.form";
import { UserAccountPayload } from "@shared/models/payload/app-user.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";

import { UserLoginFormComponent } from "../user-login-form/user-login-form.component";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";

@Component({
	selector: "app-user-login-modal",
	templateUrl: "./user-login-modal.component.html",
	styleUrls: ["./user-login-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class UserLoginModalComponent extends BaseComponent implements AfterViewInit {
	@ViewChild(UserLoginFormComponent) appUserLoginFormComponent: UserLoginFormComponent;

	isSubmitting = false;
	private _organizationUuid: string;

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<UserLoginModalComponent>,
		private appUserWrapperService: AppUserWrapperService,
		private changeDetectorRef: ChangeDetectorRef,
		private _companyWrapperService: CompanyWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			userDetails: AppUserViewModel;
		}
	) {
		super();
		this._getCompanyDetails();
	}

	ngAfterViewInit(): void {
		this.changeDetectorRef.detectChanges();
	}

	private _getCompanyDetails(): void {
		this._companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this._organizationUuid = data.idUlid;
				},
			});
	}

	public checkInactiveCondition() {
		if(this.appUserLoginFormComponent.loginDetailsFormGroup.value.status) {
			this.updateLoginDetails();
			return;
		}

		this.isSubmitting = true;

		this.appUserWrapperService
			.checkUserAssociation(this._organizationUuid, this.data.userDetails.staffIdUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: res => {
					if(!res.canInactivate) {
						const message = this.translocoService.translate(
							"cant_inactivate_schedule_available",
							{},
							"userManagementSetup"
						);
						this.utilityService.showSnackBarCloseLabel(message, "error");
					} else {
						this.updateLoginDetails();
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			})
	}

	private updateLoginDetails() {
		this.isSubmitting = true;
		const payload = new UserAccountPayload();
		payload.mapUserDetails(this.data.userDetails);
		payload.mapUserLoginDetails(
			this.appUserLoginFormComponent.loginDetailsFormGroup.value as UserLoginDetailsFormModel
		);
		payload.mapTeams(this.data.userDetails.teamsIds.map(team => team.idUlid));



		this.appUserWrapperService
			.addUser(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate(
						"Login details updated successfully",
						{},
						"userManagementSetup"
					);
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}


}
