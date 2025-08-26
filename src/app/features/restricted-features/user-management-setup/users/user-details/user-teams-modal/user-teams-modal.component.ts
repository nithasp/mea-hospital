import { finalize } from "rxjs/operators";

import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AssignTeamsFormModel } from "@shared/models/forms/app-user.form";
import { UserAccountPayload } from "@shared/models/payload/app-user.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";

@Component({
	selector: "app-user-teams-modal",
	templateUrl: "./user-teams-modal.component.html",
	styleUrls: ["./user-teams-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class UserTeamsModalComponent extends BaseComponent {
	isSubmitting = false;

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<UserTeamsModalComponent>,
		private appUserWrapperService: AppUserWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			userDetails: AppUserViewModel;
			locallyAssignedTeams: AssignTeamsFormModel[];
		}
	) {
		super();
	}

	updateEmploymentDetails() {
		this.isSubmitting = true;
		const payload = new UserAccountPayload();
		payload.mapUserDetails(this.data.userDetails);
		payload.mapTeams(this.data.locallyAssignedTeams.map(value => value.teamId as string));
		this.appUserWrapperService
			.addUser(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Teams assigned successfully", {}, "userManagementSetup");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
