import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RelationContactPersonFormComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-perosn-form/relation-contact-person-form.component";
import { RelativeContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { StaffPayload } from "@shared/models/payload/staff.payload";
import { RelativeContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-staff-relative-contact-person-form-modal",
	templateUrl: "./staff-relative-contact-person-form-modal.component.html",
	styleUrls: ["./staff-relative-contact-person-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffRelativeContactPersonFormModalComponent extends BaseComponent {
	@ViewChild(RelationContactPersonFormComponent)
	emergencyContactFormComponent?: RelationContactPersonFormComponent;

	isSubmitting = false;

	constructor(
		private fb: FormBuilder,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private formService: FormService,
		private matDialogRef: MatDialogRef<StaffRelativeContactPersonFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			relativeContactPersonData: RelativeContactPersonViewModel;
			staffData: StaffBasicInfoViewModel;
			organizationId: string;
		}
	) {
		super();
	}

	updateRelativeContactDetails() {
		this.emergencyContactFormComponent?.relativeContactPersonForm.markAllAsTouched();
		if (
			this.emergencyContactFormComponent?.relativeContactPersonForm.invalid ||
			this.formService.compareValues(
				this.emergencyContactFormComponent?.relativeContactPersonForm.value,
				this.matDialogRef
			)
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = StaffPayload.mapFromViewModel(this.data.staffData);
		payload.mapEmergencyContactDetails(
			[this.emergencyContactFormComponent?.relativeContactPersonForm.value as RelativeContactPersonFormModel],
			[]
		);
		this.staffWrapperService
			.addStaff(this.data.organizationId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate(
						"Staff emergency contact details updated successfully",
						{},
						"shared"
					);
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
