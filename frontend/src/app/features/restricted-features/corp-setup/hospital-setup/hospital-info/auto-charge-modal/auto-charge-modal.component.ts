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

import { CURRENCY_SYMBOL } from "@shared/constants/utility";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { HospitalAutoChargeFormComponent } from "../../hospital-auto-charge-form/hospital-auto-charge-form.component";

@Component({
  selector: 'app-auto-charge-modal',
  templateUrl: './auto-charge-modal.component.html',
  styleUrls: ['./auto-charge-modal.component.scss']
})
export class AutoChargeModalComponent  extends BaseComponent {
	@ViewChild(HospitalAutoChargeFormComponent)	hospitalAutoChargeFormComponent?: HospitalAutoChargeFormComponent;

	isSubmitting = false;

	constructor(
		private fb: FormBuilder,
		private hospitalWrapperService: HospitalWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<HospitalAutoChargeFormComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: { viewData: HospitalViewModel }
	) {
		super();
	}

	public updateAutoChargeDetails() {
		this.hospitalAutoChargeFormComponent?.autoChargeFormGroup?.markAllAsTouched();
		if (
			this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.invalid ||
			(this.data &&
				this.formService.compareValues(
					this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.value,
					this.matDialogRef
				))
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = HospitalPayload.mapFromFormModel(
			this.hospitalAutoChargeFormComponent?.autoChargeFormGroup.value as HospitalBasicDetailFormModel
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