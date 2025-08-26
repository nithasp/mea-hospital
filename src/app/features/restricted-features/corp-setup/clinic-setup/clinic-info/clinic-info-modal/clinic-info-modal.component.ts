import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ClinicBasicDetailFormModel } from "@shared/models/forms/clinic.form";
import { ClinicPayload } from "@shared/models/payload/clinic.payload";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";

import { ClinicBasicInfoFormComponent } from "../../clinic-basic-info-form/clinic-basic-info-form.component";

@Component({
	selector: "app-clinic-info-modal",
	templateUrl: "./clinic-info-modal.component.html",
	styleUrls: ["./clinic-info-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class ClinicInfoModalComponent extends BaseComponent {
	@ViewChild(ClinicBasicInfoFormComponent)
	clinicBasicInfoFormComponent?: ClinicBasicInfoFormComponent;

	isSubmitting = false;

	constructor(
		private fb: FormBuilder,
		private clinicWrapperService: ClinicWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<ClinicInfoModalComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: { viewData: ClinicViewModel }
	) {
		super();
	}

	updateBasicDetails() {
		this.clinicBasicInfoFormComponent?.basicDetailFormGroup.markAllAsTouched();
		if (
			this.clinicBasicInfoFormComponent?.basicDetailFormGroup.invalid ||
			(this.data &&
				this.formService.compareValues(
					this.clinicBasicInfoFormComponent?.basicDetailFormGroup.value,
					this.matDialogRef
				))
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = ClinicPayload.mapFromFormModel(
			this.clinicBasicInfoFormComponent?.basicDetailFormGroup.value as ClinicBasicDetailFormModel
		);
		this.clinicWrapperService
			.addClinic(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Clinic basic details updated successfully", {}, "corpSetup");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
