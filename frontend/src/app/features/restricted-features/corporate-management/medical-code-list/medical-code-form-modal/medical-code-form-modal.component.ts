import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { MedicalCodeParentForm, MedicalCodeParentFormModel } from "@shared/models/forms/medical-code-parent.form";
import { FormService } from "@shared/services/global-services/base/form.service";
import { MedicalCodeWrapperService } from "@shared/services/local-services/wrapper/medical-code-wrapper.service";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { finalize } from "rxjs";
import { MedicalCodeParentPayload } from "@shared/models/payload/medical-code-parent.payload";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-medical-code-form-modal",
	templateUrl: "./medical-code-form-modal.component.html",
	styleUrls: ["./medical-code-form-modal.component.scss"]
})
export class MedicalCodeFormModalComponent extends BaseComponent implements OnInit {
	public medicalCodeParentFormGroup: FormGroup<MedicalCodeParentForm>;
	public isLoading = false;
	public statusEnum = StatusEnum;
	public updated_at: string;
	public updated_by: string;

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private medicalcodeWrapperService: MedicalCodeWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<MedicalCodeFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: number;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
	}

	initializeForm() {
		this.medicalCodeParentFormGroup = this.fb.group<MedicalCodeParentForm>(new MedicalCodeParentForm());

		if (this.data.isEditMode && this.data.id) {
			this.isLoading = true;
			this.medicalcodeWrapperService
				.getMedicalCodeParentById(this.data.id)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.updated_at = response.updated_at;
						this.updated_by = response.updated_by_name;
						this.medicalCodeParentFormGroup.patchValue(MedicalCodeParentFormModel.mapFromViewModel(response));
					},
					error: error => {
						this.utilityService.displayErrorSnackbarWithMessage(error.error.data);
					}
				});
			this.formService.setInitialFormValue(this.medicalCodeParentFormGroup.value);
		}
	}

	public addMedicalCodeParent() {
		this.medicalCodeParentFormGroup.markAllAsTouched();
		if (this.medicalCodeParentFormGroup.invalid) {
			return;
		}
		this.isLoading = true;
		const payload = MedicalCodeParentPayload.mapFromFormModel(
			this.medicalCodeParentFormGroup.getRawValue() as MedicalCodeParentFormModel
		);
		const params = { child: false };
		this.medicalcodeWrapperService
			.addMedicalCodeParent(payload, params)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"medical_code_parent_added_successfully",
						{},
						"corporateManagement"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: error => {
					this.utilityService.displayErrorSnackbarWithMessage(error.error.data);
				}
			});
	}

	public updateMedicalCodeParent() {
		this.isLoading = true;
		this.medicalCodeParentFormGroup.markAllAsTouched();
		if (
			this.medicalCodeParentFormGroup.invalid ||
			(this.data.isEditMode && this.formService.compareValues(this.medicalCodeParentFormGroup.value, this.matDialogRef))
		) {
			return;
		}
		const payload = MedicalCodeParentPayload.mapFromFormModel(
			this.medicalCodeParentFormGroup.getRawValue() as MedicalCodeParentFormModel
		);
		const params = { child: false };
		this.medicalcodeWrapperService
			.updateMedicalCodeParent(Number(this.data.id), payload, params)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"medical_code_parent_updated_successfully",
						{},
						"corporateManagement"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: error => {
					this.utilityService.displayErrorSnackbarWithMessage(error.error.data);
				}
			});
	}
}
