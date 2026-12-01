import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

import { DeviceForm, DeviceFormModel } from "../../core/models/forms/device.form";
import { AddDevicePayload, UpdateDevicePayload } from "../../core/models/payloads/device.payload";
import { DeviceViewModel } from "../../core/models/views/device.view";
import { MasterDataWrapperService } from "../../core/services/wrapper/master-data-wrapper.service";

@Component({
	selector: "app-device-form-modal",
	templateUrl: "./device-form-modal.component.html",
	styleUrls: ["./device-form-modal.component.scss"]
})
export class DeviceFormModalComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<DeviceForm>;

	isLoading = true;
	isSubmitting = false;

	isEditMode = this.data.isEditMode;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<DeviceFormModalComponent>,
		private masterDataWrapperService: MasterDataWrapperService,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			selectedDevice?: DeviceViewModel;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	initializeForm() {
		this.formGroup = this.fb.group<DeviceForm>(new DeviceForm());

		if (this.data.selectedDevice) {
			this.formGroup.patchValue(DeviceFormModel.mapFromViewModel(this.data.selectedDevice));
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
			const payload = UpdateDevicePayload.mapFromFormModel(this.formGroup.getRawValue() as DeviceFormModel);
			this.masterDataWrapperService
				.updateDevice(payload)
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
			const payload = AddDevicePayload.mapFromFormModel(this.formGroup.getRawValue() as DeviceFormModel);
			this.masterDataWrapperService
				.addDevice(payload)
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
	// 				? response.filter(item => item.id === this.data.selectedDevice?.typeRightId)
	// 				: response;
	// 		}
	// 	});
	// }
}
