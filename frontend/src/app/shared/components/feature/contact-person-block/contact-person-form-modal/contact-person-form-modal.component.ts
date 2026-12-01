import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ContactPersonFormComponent } from "@shared/components/feature/contact-person-block/contact-person-form/contact-person-form.component";
import { ContactPersonEntityEnum } from "@shared/enums/contact-person-entity.enum";
import { ContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { ContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-contact-person-form-modal",
	templateUrl: "./contact-person-form-modal.component.html",
	styleUrls: ["./contact-person-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ContactPersonFormModalComponent extends BaseComponent {
	@ViewChild(ContactPersonFormComponent)
	contactPersonFormComponent?: ContactPersonFormComponent;

	isSaving = false;

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<ContactPersonFormModalComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			contactPersonEntity: ContactPersonEntityEnum;
			selectedContactPerson: ContactPersonViewModel;
			saveContactPersonFn: (
				contactPersonFormData: ContactPersonFormModel
			) => Observable<HospitalViewModel | ClinicViewModel | CompanyViewModel>;
		}
	) {
		super();
	}

	saveContactPerson() {
		this.contactPersonFormComponent?.contactPersonForm?.markAllAsTouched();
		if (this.contactPersonFormComponent?.contactPersonForm?.invalid) {
			return;
		}
		if (
			this.data.isEditMode &&
			this.formService.compareValues(this.contactPersonFormComponent?.contactPersonForm.value, this.matDialogRef, [
				"mobileNumberCountryCode",
				"phoneNumberCountryCode"
			])
		) {
			return;
		}
		this.isSaving = true;
		const formData = this.contactPersonFormComponent?.contactPersonForm.value as ContactPersonFormModel;
		this.data
			.saveContactPersonFn(formData)
			.pipe(
				finalize(() => (this.isSaving = false)),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					const message = this.data.isEditMode
						? this.translocoService.translate("Contact person updated successfully", {}, "shared")
						: this.translocoService.translate("Contact person added successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
