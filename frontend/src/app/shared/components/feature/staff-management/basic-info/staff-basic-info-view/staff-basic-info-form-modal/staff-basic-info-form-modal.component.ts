import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffBasicInfoFormComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-form/staff-basic-info-form.component";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { StaffBasicInfoFormModel } from "@shared/models/forms/staff.form";
import { StaffPayload } from "@shared/models/payload/staff.payload";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-staff-basic-info-form-modal",
	templateUrl: "./staff-basic-info-form-modal.component.html",
	styleUrls: ["./staff-basic-info-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffBasicInfoFormModalComponent extends BaseComponent {
	@ViewChild(StaffBasicInfoFormComponent)
	staffBasicInfoFormComponent?: StaffBasicInfoFormComponent;

	isSubmitting = false;

	constructor(
		private fb: FormBuilder,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private formService: FormService,
		private matDialogRef: MatDialogRef<StaffBasicInfoFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			staffData: StaffBasicInfoViewModel;
			staffType: StaffTypeEnum;
			organizationId: string;
		}
	) {
		super();
	}

	updateBasicDetails() {
		this.staffBasicInfoFormComponent?.basicDetailFormGroup?.markAllAsTouched();
		if (
			this.staffBasicInfoFormComponent?.basicDetailFormGroup.invalid ||
			this.formService.compareValues(this.staffBasicInfoFormComponent?.basicDetailFormGroup.value, this.matDialogRef)
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = StaffPayload.mapFromFormModel(
			this.staffBasicInfoFormComponent?.basicDetailFormGroup.value as StaffBasicInfoFormModel,
			this.data.staffData.isMedicalParty
		);
		this.staffWrapperService
			.addStaff(this.data.organizationId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Staff basic details updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
