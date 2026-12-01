import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

import { ExpenseForm, ExpenseFormModel } from "../../core/models/forms/expense.form";
import { ExpensePayload } from "../../core/models/payloads/expense.payload";
import { ExpenseViewModel } from "../../core/models/views/expense.view";
import { SocialWorkWrapperService } from "../../core/services/wrapper/social-work-wrapper.service";

@Component({
	selector: "app-record-of-expense-modal",
	templateUrl: "./record-of-expense-modal.component.html",
	styleUrls: ["./record-of-expense-modal.component.scss"]
})
export class RecordOfExpenseModalComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<ExpenseForm>;
	searchHospitalOption = this.data.searchHospitalOption;
	isLoading = true;
	isSubmitting = false;
	isEditModeRegister = this.data.isEditModeRegister;
	socialId = this.data.socialId;
	modalData = this.data.modalData;
	isEditModeExpense = this.data.isEditModeExpense;
	isViewMode = this.data.isViewMode;

	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	constructor(
		private fb: FormBuilder,
		private matExpenseForm: MatDialogRef<RecordOfExpenseModalComponent>,
		private socialWorkWrapperService: SocialWorkWrapperService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<RecordOfExpenseModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditModeRegister: boolean;
			isEditModeExpense: boolean;
			isViewMode: boolean;
			searchHospitalOption: any;
			socialId: string;
			modalData: ExpenseViewModel;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.formGroup.controls.hospital_id.valueChanges.subscribe(value => {
			const findhospital = this.searchHospitalOption.find((i: any) => i.id === value);
			if (findhospital) {
				this.formGroup.controls.hospital_name.patchValue(findhospital.title);
			}
		});
		// this.formGroup.controls.dateRange.valueChanges.subscribe(value => {
		// 	if (value && value.begin && value.end) {
		// 		const dateAmount = this.calculateDateDiff(value.begin, value.end);
		// 		this.formGroup.controls.total_date.patchValue(dateAmount);
		// 	}
		// });
	}

	initializeForm() {
		this.formGroup = this.fb.group<ExpenseForm>(new ExpenseForm());
		if (this.isEditModeExpense) {
			this.formGroup.patchValue(this.modalData);
			if (this.isEditModeRegister) {
				this.formGroup.controls.hospital_name.patchValue(this.modalData.hospital.name);
			} else {
				this.formGroup.controls.hospital_name.patchValue(this.modalData.hospital_name);
			}

			// this.formGroup.controls.dateRange.patchValue({
			// 	begin: formatLocalDate(this.modalData.admitted_date),
			// 	end: formatLocalDate(this.modalData.discharged_date)
			// });
		}
	}

	calculateRegisterDateDiff() {
		const admitted_date = this.formGroup.controls.admitted_date.value;
		const discharged_date = this.formGroup.controls.discharged_date.value;

		if (admitted_date && discharged_date) {
			var date1: any = new Date(admitted_date);
			var date2: any = new Date(discharged_date);
			var diffDays: any = Math.floor((date2 - date1) / (1000 * 60 * 60 * 24));

			// return diffDays;
			this.formGroup.controls.total_date.patchValue(diffDays + 1);
		} else this.formGroup.controls.total_date.patchValue(null);
	}
	resetDateDiff() {
		this.formGroup.controls.total_date.patchValue(null);
	}

	calculateDateDiff(date1: any, date2: any) {
		var date1: any = new Date(date1);
		var date2: any = new Date(date2);
		var diffDays: any = Math.floor((date2 - date1) / (1000 * 60 * 60 * 24));

		return diffDays;
	}

	submitHandler() {
		this.formGroup.markAllAsTouched();

		const payload = ExpensePayload.mapFromFormModel(this.formGroup.getRawValue() as ExpenseFormModel);
		// payload.mapDateRange(this.formGroup.controls.dateRange.value as IDateRange);
		if (this.formGroup.invalid) {
			return;
		}

		if (!this.isEditModeRegister) {
			this.matExpenseForm.close({
				isEditModeRegister: this.isEditModeRegister,
				data: payload
			});
		} else {
			if (this.socialId) {
				if (this.isEditModeExpense) {
					this.isSubmitting = true;
					this.socialWorkWrapperService
						.updateMedicalService(payload, this.modalData.id)
						.pipe(
							this.pickFirstOrUntil(),
							finalize(() => (this.isSubmitting = false))
						)
						.subscribe({
							next: response => {
								this.utilityService.showSnackBarCloseLabel("updated medical service successfully");
								this.matDialogRef.close({
									isEditModeRegister: this.isEditModeRegister
								});
							},
							error: err => this.utilityService.displayErrorSnackbar(err)
						});
				} else {
					payload.mapSocialId(+this.socialId);
					this.isSubmitting = true;
					this.socialWorkWrapperService
						.saveMedicalService(payload)
						.pipe(
							this.pickFirstOrUntil(),
							finalize(() => (this.isSubmitting = false))
						)
						.subscribe({
							next: response => {
								this.utilityService.showSnackBarCloseLabel("added medical service successfully");
								this.matDialogRef.close({
									isEditModeRegister: this.isEditModeRegister
								});
							},
							error: err => this.utilityService.displayErrorSnackbar(err)
						});
				}
			}
		}
	}
}
