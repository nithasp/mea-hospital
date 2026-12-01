import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffContactInfoFormComponent } from "@shared/components/feature/staff-management/basic-info/staff-contact-info-form/staff-contact-info-form.component";
import { isValidStaffContact } from "@shared/functions/staff-management-utility-function";
import { StaffContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { StaffPayload } from "@shared/models/payload/staff.payload";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-staff-contact-info-form-modal",
	templateUrl: "./staff-contact-info-form-modal.component.html",
	styleUrls: ["./staff-contact-info-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffContactInfoFormModalComponent extends BaseComponent {
	@ViewChild(StaffContactInfoFormComponent)
	staffContactInfoFormComponent?: StaffContactInfoFormComponent;

	isSubmitting = false;

	constructor(
		private fb: FormBuilder,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private formService: FormService,
		private matDialogRef: MatDialogRef<StaffContactInfoFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			staffData: StaffBasicInfoViewModel;
			organizationId: string;
		}
	) {
		super();
	}

	updateContactDetails() {
		const isValidContact = isValidStaffContact(this.staffContactInfoFormComponent);
		if (
			this.formService.compareValues(
				this.staffContactInfoFormComponent?.staffContactFormGroup.value,
				this.matDialogRef
			) ||
			!isValidContact
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = StaffPayload.mapFromViewModel(this.data.staffData);
		/* map contact information payload */
		const contactPersonInfo = this.staffContactInfoFormComponent?.staffContactFormGroup
			?.value as StaffContactPersonFormModel;
		const addedPhoneNumbers = this.staffContactInfoFormComponent?.locallyAddedContacts || [];
		const addedSocialMedia = this.staffContactInfoFormComponent?.locallyAddedSocialMedia || [];
		payload.mapContactDetails(contactPersonInfo, addedPhoneNumbers, addedSocialMedia);

		this.staffWrapperService
			.addStaff(this.data.organizationId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Staff contact details updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
