import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HospitalBasicDetailFormModel } from "@shared/models/forms/hospital.form";
import { HospitalPayload } from "@shared/models/payload/hospital.payload";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";

import { HospitalBasicInfoFormComponent } from "../../hospital-basic-info-form/hospital-basic-info-form.component";

@Component({
	selector: "app-hospital-info-modal",
	templateUrl: "./hospital-info-modal.component.html",
	styleUrls: ["./hospital-info-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class HospitalInfoModalComponent extends BaseComponent {
	@ViewChild(HospitalBasicInfoFormComponent)
	hospitalBasicInfoFormComponent?: HospitalBasicInfoFormComponent;

	isSubmitting = false;

	constructor(
		private fb: FormBuilder,
		private hospitalWrapperService: HospitalWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<HospitalInfoModalComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: { viewData: HospitalViewModel }
	) {
		super();
	}

	updateBasicDetails() {
		this.hospitalBasicInfoFormComponent?.basicDetailFormGroup?.markAllAsTouched();
		if (
			this.hospitalBasicInfoFormComponent?.basicDetailFormGroup.invalid ||
			(this.data &&
				this.formService.compareValues(
					this.hospitalBasicInfoFormComponent?.basicDetailFormGroup.value,
					this.matDialogRef
				))
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = HospitalPayload.mapFromFormModel(
			this.hospitalBasicInfoFormComponent?.basicDetailFormGroup.value as HospitalBasicDetailFormModel
		);
		this.hospitalWrapperService
			.addHospital(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate(
						"Hospital basic details updated successfully",
						{},
						"corpSetup"
					);
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
