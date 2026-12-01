import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RegistrationFormComponent } from "@shared/components/feature/staff-management/identifications/registration-block/registration-form/registration-form.component";
import { isValidStaffRegistration } from "@shared/functions/staff-management-utility-function";
import { StaffRegistrationFormModel } from "@shared/models/forms/staff.form";
import { StaffIdentificationPayload } from "@shared/models/payload/staff.payload";
import { StaffRegistrationViewModel } from "@shared/models/view/staff.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-registration-form-modal",
	templateUrl: "./registration-form-modal.component.html",
	styleUrls: ["./registration-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class RegistrationFormModalComponent extends BaseComponent {
	@ViewChild(RegistrationFormComponent)
	registrationFormComponent?: RegistrationFormComponent;

	isSaving = false;

	constructor(
		private staffWrapperService: StaffWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private formService: FormService,
		private matDialogRef: MatDialogRef<RegistrationFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			organizationId: string;
			staffId: string;
			selectedRegistration: StaffRegistrationViewModel;
			isPopupView: boolean;
		}
	) {
		super();
	}

	saveRegistration() {
		if (
			this.data.isEditMode &&
			this.formService.compareValues(this.registrationFormComponent?.registrationFormGroup.value, this.matDialogRef)
		) {
			return;
		}
		if (!this.data.isEditMode) {
			const isValidRegistration = isValidStaffRegistration(this.registrationFormComponent);
			if (!isValidRegistration) {
				return;
			}
		}
		this.saveData();
	}

	private saveData() {
		this.isSaving = true;
		const payload = new StaffIdentificationPayload();
		if (this.data.isEditMode) {
			payload.mapRegistration([
				this.registrationFormComponent?.registrationFormGroup.value as StaffRegistrationFormModel
			],[]);
		} else {
			payload.mapRegistration(
				this.registrationFormComponent?.locallyAddedStaffRegistration as StaffRegistrationFormModel[]
			,[]);
		}
		this.staffWrapperService
			.addStaffIdentificationDetails(this.data.organizationId, this.data.staffId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSaving = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Registration updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
