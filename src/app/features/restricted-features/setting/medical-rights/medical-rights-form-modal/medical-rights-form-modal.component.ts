import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ICommonFilters } from "../../core/interfaces/base/IFilters";
import { IDropdownItem } from "../../core/interfaces/http/IDropdownItem";
import { MedicalRightForm, MedicalRightFormModel } from "../../core/models/forms/medicalRight.form";
import { UpdateMedicalRightPayload } from "../../core/models/payloads/medicalRight.payload";
import { MedicalRightViewModel } from "../../core/models/views/medicalRight.view";
import { MasterDataWrapperService } from "../../core/services/wrapper/master-data-wrapper.service";

@Component({
	selector: "app-medical-rights-form-modal",
	templateUrl: "./medical-rights-form-modal.component.html",
	styleUrls: ["./medical-rights-form-modal.component.scss"]
})
export class MedicalRightsFormModalComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<MedicalRightForm>;

	isLoading = true;
	isSubmitting = false;

	rights: AutoCompleteOption<IDropdownItem>[] = [];
	rightTypes: AutoCompleteOption<IDropdownItem>[] = [];

	isEditMode = this.data.isEditMode;

	pageConfig: ICommonFilters = {
		per_page: DEFAULT_PAGE_SIZE,
		page: 1
	};

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<MedicalRightsFormModalComponent>,
		private masterDataWrapperService: MasterDataWrapperService,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			selectedMedicalRights?: MedicalRightViewModel;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getRightTypes();
		this.getRights();
	}

	initializeForm() {
		this.formGroup = this.fb.group<MedicalRightForm>(new MedicalRightForm());

		if (this.data.selectedMedicalRights) {
			this.formGroup.patchValue(MedicalRightFormModel.mapFromViewModel(this.data.selectedMedicalRights));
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
			const payload = UpdateMedicalRightPayload.mapFromFormModel(this.formGroup.getRawValue() as MedicalRightFormModel);
			this.masterDataWrapperService
				.updateMedicalRight(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel(
							this.translocoService.translate("Medical Right updated successfully", {}, "setting")
						);
						this.matDialogRef.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		} else {
			// NOTE: no add mode for Medical-rights
			// const payload = AddMedicalRightPayload.mapFromFormModel(this.formGroup.getRawValue() as MedicalRightFormModel);
			// this.masterDataWrapperService
			// 	.addMedicalRight(payload)
			// 	.pipe(
			// 		this.pickFirstOrUntil(),
			// 		finalize(() => (this.isSubmitting = false))
			// 	)
			// 	.subscribe({
			// 		next: response => {
			// 			this.utilityService.showSnackBarCloseLabel(
			// 				this.translocoService.translate("Medical Right added successfully", {}, "setting")
			// 			);
			// 			this.matDialogRef.close(response);
			// 		},
			// 		error: err => this.utilityService.displayErrorSnackbar(err)
			// 	});
		}
	}

	private getRights() {
		// this.masterDataWrapperService.getRights().subscribe({
		// 	next: response => {
		// 		this.rights = this.isEditMode
		// 			? response.filter(item => item.id === this.data.selectedMedicalRights?.rightId)
		// 			: response;
		// 	}
		// });
		if (this.data.selectedMedicalRights?.rightId && this.data.selectedMedicalRights?.rightName) {
			const data = { id: this.data.selectedMedicalRights.rightId, name: this.data.selectedMedicalRights?.rightName };
			this.rights = [
				{ id: this.data.selectedMedicalRights.rightId, value: this.data.selectedMedicalRights?.rightName, data }
			];
		}
	}
	private getRightTypes() {
		this.masterDataWrapperService.getRightTypes().subscribe({
			next: response => {
				this.rightTypes = this.isEditMode
					? response.filter(item => item.id === this.data.selectedMedicalRights?.typeRightId)
					: response;
			}
		});
	}
}
