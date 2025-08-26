import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DepartmentFormModalComponent } from "@shared/components/feature/department-view/department-form-modal/department-form-modal.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ICommonFilters } from "../../core/interfaces/base/IFilters";
import { IDropdownItem } from "../../core/interfaces/http/IDropdownItem";
import { TreatmentRightForm, TreatmentRightFormModel } from "../../core/models/forms/treatmentRight.form";
import {
	AddTreatmentRightPayload,
	UpdateTreatmentRightPayload
} from "../../core/models/payloads/treatmentRight.payload";
import { MedicalTreatmentRightViewModel } from "../../core/models/views/medicalTreatmentRight.view";
import { MasterDataWrapperService } from "../../core/services/wrapper/master-data-wrapper.service";
import { TreatmentRightWrapperService } from "../../core/services/wrapper/treatment-right-wrapper.service";

@Component({
	selector: "app-treatment-rights-form-modal",
	templateUrl: "./treatment-rights-form-modal.component.html",
	styleUrls: ["./treatment-rights-form-modal.component.scss"]
})
export class TreatmentRightsFormModalComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<TreatmentRightForm>;

	isLoading = true;
	isSubmitting = false;

	rights: AutoCompleteOption<IDropdownItem>[] = [];
	rightTypes: AutoCompleteOption<IDropdownItem>[] = [];

	// companyDetails: CompanyViewModel | null = null;
	activeLanguage = TranslationLanguageEnum.ENGLISH;

	translationLanguageEnum = TranslationLanguageEnum;
	isEditMode = this.data.isEditMode;

	pageConfig: ICommonFilters = {
		per_page: DEFAULT_PAGE_SIZE,
		page: 1
	};

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<DepartmentFormModalComponent>,
		private treatmentRightWrapperService: TreatmentRightWrapperService,
		private masterDataWrapperService: MasterDataWrapperService,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			selectedTreatmentRights?: MedicalTreatmentRightViewModel;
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
		this.formGroup = this.fb.group<TreatmentRightForm>(new TreatmentRightForm());

		if (this.data.selectedTreatmentRights) {
			this.formGroup.patchValue(TreatmentRightFormModel.mapFromViewModel(this.data.selectedTreatmentRights));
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
			const payload = UpdateTreatmentRightPayload.mapFromFormModel(
				this.formGroup.getRawValue() as TreatmentRightFormModel
			);
			this.masterDataWrapperService
				.updateTreatmentRight(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel("Treatment Right updated successfully");
						this.matDialogRef.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		} else {
			const payload = AddTreatmentRightPayload.mapFromFormModel(
				this.formGroup.getRawValue() as TreatmentRightFormModel
			);
			this.treatmentRightWrapperService
				.addTreatmentRight(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						const successMessage = this.data.isEditMode
							? this.translocoService.translate("Treatment Right updated successfully", {}, "setting")
							: this.translocoService.translate("Treatment Right added successfully", {}, "setting");
						this.utilityService.showSnackBarCloseLabel(successMessage);
						this.matDialogRef.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		}
	}

	private getRights() {
		this.treatmentRightWrapperService.getRights().subscribe({
			next: response => {
				this.rights = this.isEditMode
					? response.filter(item => item.id === this.data.selectedTreatmentRights?.rightId)
					: response;
			}
		});
	}
	private getRightTypes() {
		this.treatmentRightWrapperService.getRightTypes().subscribe({
			next: response => {
				this.rightTypes = this.isEditMode
					? response.filter(item => item.id === this.data.selectedTreatmentRights?.typeRightId)
					: response;
			}
		});
	}
}
