import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RelationContactPersonFormComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-perosn-form/relation-contact-person-form.component";
import { RelativeContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-relation-contact-person-form-modal",
	templateUrl: "./relation-contact-person-form-modal.component.html",
	styleUrls: ["./relation-contact-person-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class RelationContactPersonFormModalComponent extends BaseComponent {
	@ViewChild(RelationContactPersonFormComponent)
	relationContactPersonFormComponent?: RelationContactPersonFormComponent;

	isSaving = false;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<RelationContactPersonFormModalComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			selectedRelativeContactPerson: RelativeContactPersonViewModel;
			savedRelativeContactPerson: RelativeContactPersonViewModel[];
			saveRelativeContactPersonFn: (
				emergencyContactFormModelComponent: RelationContactPersonFormComponent
			) => Observable<RelativeContactPersonViewModel>;
		}
	) {
		super();
	}

	saveRelativeContactPerson() {
		this.relationContactPersonFormComponent?.relativeContactPersonForm?.markAllAsTouched();
		if (this.relationContactPersonFormComponent?.relativeContactPersonForm?.invalid) {
			return;
		}
		if (
			this.data.isEditMode &&
			this.formService.compareValues(
				this.relationContactPersonFormComponent?.relativeContactPersonForm.value,
				this.matDialogRef
			)
		) {
			return;
		}
		this.isSaving = true;
		const formData = this.relationContactPersonFormComponent?.relativeContactPersonForm
			.value as RelationContactPersonFormComponent;
		this.data
			.saveRelativeContactPersonFn(formData)
			.pipe(
				finalize(() => (this.isSaving = false)),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					const message = this.data.isEditMode
						? this.translocoService.translate("Emergency Contact updated successfully")
						: this.translocoService.translate("Emergency Contact added successfully");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
