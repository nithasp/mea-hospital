import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IncomeTypeForm, IncomeTypeFormModel } from "@shared/models/forms/income-type.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IncomeTypePayload } from "@shared/models/payload/income-type.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IncomeTypeWrapperService } from "@shared/services/local-services/wrapper/income-type-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Component({
	selector: "app-income-form-modal",
	templateUrl: "./income-form-modal.component.html",
	styleUrls: ["./income-form-modal.component.scss"]
})
export class IncomeFormModalComponent extends BaseComponent implements OnInit {
	public incomeFormGroup: FormGroup<IncomeTypeForm>;
	public isLoading = false;
	public statusEnum = StatusEnum;
	public updated_at: string;
	public updated_by: string;
	public options: Array<AutoCompleteOption<any>>;

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<IncomeFormModalComponent>,
		private utilityService: UtilityService,
		private incomeTypeWrapperService: IncomeTypeWrapperService,
		private sharedWrapperService: SharedWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: number;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
		this.initializeForm();
	}

	getEnumData() {
		let filters: ICommonFiltersV2 | any = {
			enum_type: EnumTypesApiEnum.INCOME_TYPE
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.options = response;
				}
			});
	}

	public initializeForm() {
		this.incomeFormGroup = this.fb.group<IncomeTypeForm>(new IncomeTypeForm());
		if (this.data.isEditMode && this.data.id) {
			this.isLoading = true;
			this.incomeTypeWrapperService
				.getIncomeTypeById(this.data.id)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.updated_at = response.updated_at;
						this.updated_by = response.updated_by_name;
						this.incomeFormGroup.patchValue(IncomeTypeFormModel.mapFromViewModel(response));
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
			this.formService.setInitialFormValue(this.incomeFormGroup.value);
		}
	}

	public addIncomeType() {
		this.incomeFormGroup.markAllAsTouched();
		if (this.incomeFormGroup.invalid) {
			return;
		}
		this.isLoading = true;
		const payload = IncomeTypePayload.mapFromFormModel(this.incomeFormGroup.getRawValue() as IncomeTypeFormModel);
		this.incomeTypeWrapperService
			.addIncomeType(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"income_added_successfully",
						{},
						"corporateManagement"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public updateIncomeType() {
		this.incomeFormGroup.markAllAsTouched();
		if (
			this.incomeFormGroup.invalid ||
			(this.data.isEditMode && this.formService.compareValues(this.incomeFormGroup.value, this.matDialogRef))
		) {
			return;
		}
		this.isLoading = true;
		const payload = IncomeTypePayload.mapFromFormModel(this.incomeFormGroup.getRawValue() as IncomeTypeFormModel);
		this.incomeTypeWrapperService
			.updateIncomeType(this.data.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"income_updated_successfully",
						{},
						"corporateManagement"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public getInitials(data: string) {
		const strArr = data.split("");
		const arrLen = strArr.length;
		return arrLen > 1 ? strArr[0][0] + strArr[arrLen - 1][0] : strArr[0][0];
	}
}
