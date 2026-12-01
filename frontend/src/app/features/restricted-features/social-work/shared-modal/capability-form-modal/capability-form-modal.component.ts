import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

import { LostLimbsType } from "../../core/interfaces/http/ICapabilityRegister";
import { CapabilityForm, CapabilityFormModel } from "../../core/models/forms/capability.form";
import { CapabilityPayload } from "../../core/models/payloads/capability.payload";
import { CapabilityViewModel } from "../../core/models/views/capability.view";
import { SocialWorkWrapperService } from "../../core/services/wrapper/social-work-wrapper.service";

@Component({
	selector: "app-capability-form-modal",
	templateUrl: "./capability-form-modal.component.html",
	styleUrls: ["./capability-form-modal.component.scss"]
})
export class CapabilityFormModalComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<CapabilityForm>;
	isLoading = true;
	isSubmitting = false;

	mockImpairmentDataForTab3 = [
		{
			value: true,
			label: "ไม่มีการสูญเสียสมรรถภาพ"
		},
		{
			value: false,
			label: "มีการสูญเสียสมรรถภาพของร่างกาย"
		}
	];

	organsList: LostLimbsType[] = [];
	editOrgansListAtIndex: number | null = null;
	editOrgansListText: FormControl<string | null> = new FormControl(null);

	// props data
	isEditModeRegister = this.data.isEditModeRegister;
	isEditModeCapability = this.data.isEditModeCapability;
	isViewMode = this.data.isViewMode;
	socialId = this.data.socialId;
	modalData = this.data.modalData;

	formatToThaiDate = formatToThaiDate;

	constructor(
		private fb: FormBuilder,
		private matCapabilityForm: MatDialogRef<CapabilityFormModalComponent>,
		private socialWorkWrapperService: SocialWorkWrapperService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditModeRegister: boolean;
			isEditModeCapability: boolean;
			isViewMode: boolean;
			socialId: string;
			modalData: CapabilityViewModel;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		// this.formGroup.controls.__cause___.valueChanges.subscribe(value => {
		// 	if (value) {
		// 		this.formGroup.controls.__result___.patchValue(value);
		// 	}
		// });
	}

	initializeForm() {
		this.formGroup = this.fb.group<CapabilityForm>(new CapabilityForm());
		if (this.isEditModeCapability) {
			this.formGroup.patchValue(CapabilityFormModel.mapFromViewModel(this.modalData));
			if (this.modalData.loss_limbs && this.modalData.loss_limbs.length > 0) {
				this.organsList = this.modalData.loss_limbs.sort((a, b) => a.no - b.no).map(item => item);
			}
		}
	}

	submitHandler() {
		this.formGroup.markAllAsTouched();

		const payload = CapabilityPayload.mapFromFormModel(this.formGroup.getRawValue() as CapabilityFormModel);
		payload.mapLossLimbs(this.organsList);
		if (this.formGroup.invalid) {
			return;
		}

		if (!this.isEditModeRegister) {
			this.matCapabilityForm.close({
				isEditModeRegister: this.isEditModeRegister,
				data: payload
			});
		} else {
			if (this.socialId) {
				if (this.isEditModeCapability) {
					this.isSubmitting = true;
					this.socialWorkWrapperService
						.updateCapability(payload, `${this.modalData.id}`)
						.pipe(
							this.pickFirstOrUntil(),
							finalize(() => (this.isSubmitting = false))
						)
						.subscribe({
							next: response => {
								this.utilityService.showSnackBarCloseLabel("updated capability successfully");
								this.matCapabilityForm.close({
									isEditModeRegister: this.isEditModeRegister
								});
							},
							error: err => {
								if (err.error.message) {
									return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
								} else return this.utilityService.displayErrorSnackbar(err);
							}
						});
				} else {
					payload.mapSocialId(+this.socialId);
					this.isSubmitting = true;
					this.socialWorkWrapperService
						.saveCapability(payload)
						.pipe(
							this.pickFirstOrUntil(),
							finalize(() => (this.isSubmitting = false))
						)
						.subscribe({
							next: response => {
								this.utilityService.showSnackBarCloseLabel("added capability successfully");
								this.matCapabilityForm.close({
									isEditModeRegister: this.isEditModeRegister
								});
							},
							error: err => {
								if (err.error.message) {
									return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
								} else return this.utilityService.displayErrorSnackbar(err);
							}
						});
				}
			}
		}
	}

	addNewOrgans() {
		const newOrgan = this.formGroup.controls.organs.getRawValue();
		if (newOrgan) {
			const newOrganWithNo: LostLimbsType = {
				detail: newOrgan,
				no: this.organsList.length + 1
			};
			this.organsList.push(newOrganWithNo);
			this.formGroup.controls.organs.reset();
		} else {
			this.formGroup.controls.organs.setErrors({ required: true });
			this.formGroup.controls.organs.markAsTouched();
		}
	}
	removeNewOrgans(index: number) {
		if (index > -1) {
			this.organsList.splice(index, 1);

			if (index === this.editOrgansListAtIndex) this.editOrgansListAtIndex = null;
		}
	}
	editOrgans(index: number) {
		this.editOrgansListAtIndex = index;
		this.editOrgansListText.patchValue(this.organsList[index].detail);
	}
	editOrgansDone(index: number) {
		this.editOrgansListAtIndex = null;
		this.organsList[index].detail = this.editOrgansListText.value || "";
	}
}
