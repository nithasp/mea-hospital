import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { QualificationFormComponent } from "@shared/components/feature/staff-management/qualifications/qualification-block/qualification-form/qualification-form.component";
import { isValidQualification } from "@shared/functions/staff-management-utility-function";
import { QualificationFormModel } from "@shared/models/forms/qualification.form";
import { StaffQualificationPayload } from "@shared/models/payload/staff.payload";
import { QualificationViewModel } from "@shared/models/view/qualification.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-qualification-form-modal",
	templateUrl: "./qualification-form-modal.component.html",
	styleUrls: ["./qualification-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class QualificationFormModalComponent extends BaseComponent {
	@ViewChild(QualificationFormComponent)
	qualificationFormComponent?: QualificationFormComponent;

	isSaving = false;

	constructor(
		private staffWrapperService: StaffWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private formService: FormService,
		private matDialogRef: MatDialogRef<QualificationFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			showAddMoreOption: boolean;
			organizationId: string;
			staffId: string;
			selectedQualification: QualificationViewModel;
			staffQualificationId: string;
			isPopupView: boolean;
		}
	) {
		super();
	}

	saveQualification() {
		if (
			!this.data.showAddMoreOption &&
			this.formService.compareValues(this.qualificationFormComponent?.qualificationFormGroup.value, this.matDialogRef)
		) {
			return;
		}
		if (this.data.showAddMoreOption) {
			const isValidQualifications = isValidQualification(this.qualificationFormComponent);
			if (!isValidQualifications) {
				return;
			}
		}
		this.addQualification();
	}

	private addQualification() {
		this.isSaving = true;
		const payload = new StaffQualificationPayload();
		payload.idUlid = this.data.staffQualificationId;
		if (this.data.showAddMoreOption) {
			payload.mapQualification(
				this.qualificationFormComponent?.locallyAddedQualifications as QualificationFormModel[],
				[]
			);
		} else {
			payload.mapQualification(
				[this.qualificationFormComponent?.qualificationFormGroup.value as QualificationFormModel],
				[]
			);
		}
		this.staffWrapperService
			.addStaffQualificationDetails(this.data.organizationId, this.data.staffId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSaving = false))
			)
			.subscribe({
				next: response => {
					const message = this.data.showAddMoreOption
						? this.translocoService.translate("Qualifications added successfully", {}, "shared")
						: this.translocoService.translate("Qualifications updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
