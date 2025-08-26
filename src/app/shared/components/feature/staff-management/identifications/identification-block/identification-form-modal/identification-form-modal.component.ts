import { finalize } from "rxjs/operators";

import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IdentificationFormComponent } from "@shared/components/feature/staff-management/identifications/identification-block/identification-form/identification-form.component";
import { IdentificationFormModel } from "@shared/models/forms/identification.form";
import { StaffIdentificationPayload } from "@shared/models/payload/staff.payload";
import { IdentificationViewModel } from "@shared/models/view/identification.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-identification-form-modal",
	templateUrl: "./identification-form-modal.component.html",
	styleUrls: ["./identification-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class IdentificationFormModalComponent extends BaseComponent implements OnInit {
	@ViewChild(IdentificationFormComponent)
	identificationFormComponent?: IdentificationFormComponent;

	isSaving = false;

	oldDocumentLength: number = 0;

	constructor(
		private staffWrapperService: StaffWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private formService: FormService,
		private matDialogRef: MatDialogRef<IdentificationFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isNewData: boolean;
			isEditMode: boolean;
			organizationId: string;
			staffId: string;
			selectedIdentification: IdentificationViewModel;
			isPopupView: boolean;
		}
	) {
		super();
	}

	ngOnInit() {
		if (this.data.selectedIdentification?.documents) {
			this.oldDocumentLength = this.data.selectedIdentification.documents.length;
		}
	}

	saveData() {
		if (
			this.formService.compareValues(this.identificationFormComponent?.identificationFormGroup.value, this.matDialogRef)
		) {
			return;
		}
		if (
			this.identificationFormComponent?.identificationFormGroup?.invalid &&
			this.identificationFormComponent.identificationFormGroup.controls.documents.value.length < 1
		) {
			return;
		}
		this.identificationFormComponent?.identificationFormGroup.markAllAsTouched();
		if (this.identificationFormComponent?.identificationFormGroup.invalid) {
			return;
		}
		this.isSaving = true;
		const identification = this.identificationFormComponent?.identificationFormGroup.value as IdentificationFormModel;
		const payload = new StaffIdentificationPayload();
		payload.mapIdentification([identification],[]);
		payload.mapRegistration([],[]);
		this.staffWrapperService
			.addStaffIdentificationDetails(this.data.organizationId, this.data.staffId as string, payload)
			.pipe(finalize(() => (this.isSaving = false)))
			.subscribe({
				next: response => {
					const message = this.data.isNewData
						? this.translocoService.translate("Identification added successfully", {}, "shared")
						: this.translocoService.translate("Identification updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
