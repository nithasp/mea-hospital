import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	formatLocalDate,
	formatToThaiDate,
	getTomorrowLastYears,
	isAfter,
	isBefore
} from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

import { IReceipt } from "../../core/interfaces/http/IReceipt";
import { AddReceiptModalForm, AddReceiptModalFormModel } from "../../core/models/forms/add-receipt-modal.form";
import { AddReceiptModalPayload } from "../../core/models/payloads/add-receipt-modal.payload";

@Component({
	selector: "app-add-receipt-form-modal",
	templateUrl: "./add-receipt-form-modal.component.html",
	styleUrls: ["./add-receipt-form-modal.component.scss"]
})
export class AddReceiptFormModalComponent extends BaseComponent implements OnInit {
	isProcessing = false;
	addReceiptModalFormControl: FormGroup<AddReceiptModalForm>;
	isExpenseMoreThanReceipt = false;
	isDentistryDialysisMoreThanExpenseAccount = false;
	isCreateMode = this.data.isCreateMode;
	isEditMode = this.data.isEditMode;
	isViewMode = this.data.isViewMode;
	editIndex = this.data.editIndex;
	rowData = this.data.rowData;
	receiptInfoList = this.data.receiptInfoList;
	docReceiveDate = this.data.docReceiveDate;
	minReceiptDate = this.docReceiveDate !== null ? getTomorrowLastYears(this.docReceiveDate) : "";
	isInvoice = this.data.isInvoice;

	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	constructor(
		private fb: FormBuilder, // new add
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<AddReceiptFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isCreateMode: boolean;
			isEditMode: boolean;
			isViewMode: boolean;
			editIndex: number;
			rowData: any;
			docReceiveDate: string;
			receiptInfoList: IReceipt[];
			isInvoice: boolean;
		}
	) {
		super();
	}
	ngOnInit() {
		this.addReceiptModalFormControl = this.fb.group<AddReceiptModalForm>(new AddReceiptModalForm());
		if (!this.isCreateMode) this.initValue();
		this.handleChangeDoctorFees();
		this.handleChangeExpenseAccount();
	}

	initValue() {
		this.addReceiptModalFormControl.patchValue(AddReceiptModalFormModel.mapFromViewModel(this.rowData));
	}

	handleChangeDoctorFees() {
		this.addReceiptModalFormControl.controls.receipt_amount.valueChanges.subscribe((value: any) => {
			const { expense_account, doctor_fees } = this.addReceiptModalFormControl.controls;
			if (expense_account.value || doctor_fees.value) {
				const sum = (expense_account.value || 0) + (doctor_fees.value || 0);
				if (sum > value) {
					this.isExpenseMoreThanReceipt = true;
				} else {
					this.isExpenseMoreThanReceipt = false;
				}
			}
		});

		this.addReceiptModalFormControl.controls.doctor_fees.valueChanges.subscribe((value: any) => {
			const { receipt_amount, expense_account, doctor_fees } = this.addReceiptModalFormControl.controls;
			if (receipt_amount.value) {
				const sum = (value || 0) + (expense_account.value || 0);
				if (sum > receipt_amount.value) {
					this.isExpenseMoreThanReceipt = true;
				} else {
					this.isExpenseMoreThanReceipt = false;
				}
			}
		});

		this.addReceiptModalFormControl.controls.expense_account.valueChanges.subscribe((value: any) => {
			const { receipt_amount, expense_account, doctor_fees } = this.addReceiptModalFormControl.controls;
			if (receipt_amount.value) {
				const sum = (value || 0) + (doctor_fees.value || 0);
				if (sum > receipt_amount.value) {
					this.isExpenseMoreThanReceipt = true;
				} else {
					this.isExpenseMoreThanReceipt = false;
				}
			}
		});
	}

	handleChangeExpenseAccount() {
		// dentistry_fee + dialysis_fee <= expense_account
		this.addReceiptModalFormControl.controls.expense_account.valueChanges.subscribe((value: any) => {
			const { dentistry_fee, dialysis_fee } = this.addReceiptModalFormControl.controls;
			if (dentistry_fee.value || dialysis_fee.value) {
				const sum = (dentistry_fee.value || 0) + (dialysis_fee.value || 0);
				if (sum > value) {
					this.isDentistryDialysisMoreThanExpenseAccount = true;
				} else {
					this.isDentistryDialysisMoreThanExpenseAccount = false;
				}
			}
		});

		this.addReceiptModalFormControl.controls.dialysis_fee.valueChanges.subscribe((value: any) => {
			const { expense_account, dentistry_fee, dialysis_fee } = this.addReceiptModalFormControl.controls;
			if (expense_account.value) {
				const sum = (value || 0) + (dentistry_fee.value || 0);
				if (sum > expense_account.value) {
					this.isDentistryDialysisMoreThanExpenseAccount = true;
				} else {
					this.isDentistryDialysisMoreThanExpenseAccount = false;
				}
			}
		});

		this.addReceiptModalFormControl.controls.dentistry_fee.valueChanges.subscribe((value: any) => {
			const { expense_account, dentistry_fee, dialysis_fee } = this.addReceiptModalFormControl.controls;
			if (expense_account.value) {
				const sum = (value || 0) + (dialysis_fee.value || 0);
				if (sum > expense_account.value) {
					this.isDentistryDialysisMoreThanExpenseAccount = true;
				} else {
					this.isDentistryDialysisMoreThanExpenseAccount = false;
				}
			}
		});
	}

	onClickAddReceiptData() {
		this.addReceiptModalFormControl.markAllAsTouched();
		if (this.addReceiptModalFormControl.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}

		if (this.isDentistryDialysisMoreThanExpenseAccount) {
			this.utilityService.displayErrorSnackbarWithMessage("ค่าทันตกรรมและค่าล้างไตจะต้องไม่มากกว่าจำนวนเงินที่เบิกได้");
			return;
		}

		if (this.isExpenseMoreThanReceipt) {
			this.utilityService.displayErrorSnackbarWithMessage(
				"จำนวนเงินที่เบิกได้และค่าแพทย์ D/F จะต้องไม่มากกว่าจำนวนเงินทั้งหมด"
			);
			return;
		}

		const currentReceiptNo = this.addReceiptModalFormControl.controls.receipt_no.value;
		// console.log("currentReceiptNo >>>", currentReceiptNo);
		const findDuplicateReceiptNo = this.receiptInfoList.reduce((acc = 0, record, index) => {
			// NOTE: not count own ReceiptNo
			if (this.editIndex !== -1 && this.editIndex === index) return acc;

			if (record.receipt_no === currentReceiptNo) {
				return acc + 1;
			} else {
				return acc;
			}
		}, 0);
		// console.log("findDuplicateReceiptNo >>>", findDuplicateReceiptNo);

		if (findDuplicateReceiptNo) {
			this.utilityService.displayErrorSnackbarWithMessage("เลขที่ใบเสร็จซ้ำ");
		} else {
			const payload = AddReceiptModalPayload.mapFromFormModel(
				this.addReceiptModalFormControl.getRawValue() as AddReceiptModalFormModel
			);

			this.matDialogRef.close({ data: payload, isEditMode: this.isEditMode });
		}
	}

	getErrorInvalidDateText(date: string | Date | null): string {
		if (!date) return "";
		const dateWithFormat = formatLocalDate(date);
		const isReceiptExpired = isAfter(dateWithFormat, this.minReceiptDate);
		const isReceiptFuture = isBefore(dateWithFormat, this.docReceiveDate);
		if (isReceiptExpired) return "ใบเสร็จนี้หมดอายุแล้ว";
		if (isReceiptFuture) return "วันที่ออกใบเสร็จ ต้องน้อยกว่าหรือเท่ากับ วันที่รับเอกสาร";
		return "";
	}

	onRemoveFromList() {
		this.matDialogRef.close({ isRemoveFromList: true });
	}

	onBlurCountDialysis(val: any) {
		const countDialysis = this.addReceiptModalFormControl.controls.count_dialysis.value;
		if (countDialysis) this.addReceiptModalFormControl.controls.count_dialysis.patchValue(Math.floor(countDialysis));
	}
}
