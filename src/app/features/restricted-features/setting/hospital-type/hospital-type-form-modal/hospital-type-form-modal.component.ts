import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

import { HospitalTypeForm, HospitalTypeFormModel } from "../../core/models/forms/hospitalType.form";
import { AddHospitalTypePayload, UpdateHospitalTypePayload } from "../../core/models/payloads/hospitalType.payload";
import { HospitalTypeViewModel } from "../../core/models/views/hospitalType.view";
import { MasterDataWrapperService } from "../../core/services/wrapper/master-data-wrapper.service";

@Component({
	selector: "app-hospital-type-form-modal",
	templateUrl: "./hospital-type-form-modal.component.html",
	styleUrls: ["./hospital-type-form-modal.component.scss"]
})
export class HospitalTypeFormModalComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<HospitalTypeForm>;

	isLoading = true;
	isSubmitting = false;

	isEditMode = this.data.isEditMode;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<HospitalTypeFormModalComponent>,
		private masterDataWrapperService: MasterDataWrapperService,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			selectedHospitalType?: HospitalTypeViewModel;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	initializeForm() {
		this.formGroup = this.fb.group<HospitalTypeForm>(new HospitalTypeForm());

		if (this.data.selectedHospitalType) {
			this.formGroup.patchValue(HospitalTypeFormModel.mapFromViewModel(this.data.selectedHospitalType));
		}
		if (this.data.isEditMode) {
			this.formService.setInitialFormValue(this.formGroup.value);
		}
	}

	submit() {
		this.formGroup.markAllAsTouched();

		if (
			this.formGroup.invalid ||
			(this.data.isEditMode && this.formService.compareValues(this.formGroup.value, this.matDialogRef))
		) {
			return;
		}
		this.isSubmitting = true;
		if (this.isEditMode) {
			const payload = UpdateHospitalTypePayload.mapFromFormModel(this.formGroup.getRawValue() as HospitalTypeFormModel);
			this.masterDataWrapperService
				.updateHospitalType(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel(
							this.translocoService.translate("Hospital type updated successfully", {}, "setting")
						);
						this.matDialogRef.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		} else {
			const payload = AddHospitalTypePayload.mapFromFormModel(this.formGroup.getRawValue() as HospitalTypeFormModel);
			this.masterDataWrapperService
				.addHospitalType(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel(
							this.translocoService.translate("Medical Right added successfully", {}, "setting")
						);
						this.matDialogRef.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		}
	}

	// private getRightTypes() {
	// 	this.masterDataWrapperService.getRightTypes().subscribe({
	// 		next: response => {
	// 			this.rightTypes = this.isEditMode
	// 				? response.filter(item => item.id === this.data.selectedHospitalType?.typeRightId)
	// 				: response;
	// 		}
	// 	});
	// }
}
