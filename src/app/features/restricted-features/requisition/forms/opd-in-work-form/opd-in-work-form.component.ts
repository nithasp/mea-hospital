import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import {
	formatLocalDate,
	formatToThaiDate,
	getCurrentDateTime,
	getTomorrowLastYears,
	isBefore
} from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

import { IReceipt } from "../../core/interfaces/http/IReceipt";
import { OpdInWorkForm } from "../../core/models/forms/opd-in-work.form";
import { AddReceiptFormModalComponent } from "../../modals/add-receipt-form-modal/add-receipt-form-modal.component";

@Component({
	selector: "app-opd-in-work-form",
	templateUrl: "./opd-in-work-form.component.html",
	styleUrls: ["./opd-in-work-form.component.scss"]
})
export class OpdInWorkFormComponent extends BaseComponent implements OnInit {
	@Input() opdInWorkFormControl: FormGroup<OpdInWorkForm> | FormGroup<OpdInWorkForm>;
	@Input() receiptInfoList: IReceipt[];
	@Input() searchHospitalOption: any;
	@Input() isCreateMode: boolean;
	@Input() isViewMode: boolean;
	@Input() isEditMode: boolean;
	@Input() isInvoice: boolean;

	@Output() removeFromListEvent = new EventEmitter<number>();

	formatLocalDate = formatLocalDate;
	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	currentDate = getCurrentDateTime();
	currentDateLastYear = getTomorrowLastYears(this.currentDate);
	isAccidentType: boolean;
	isKidneyType: boolean;
	isDentistryType: boolean;
	treatmentOption: any[] = [
		{ id: 1, value: "เบิกค่ารักษา", data: 1 },
		{ id: 2, value: "รพ.กฟน.ส่ง", data: 2 }
	];
	listRadio: IRadio[] = [
		{
			label: "เจ็บป่วย",
			value: 1
		},
		{
			label: "อุบัติเหตุ",
			value: 2
		},
		{
			label: "ล้างไต",
			value: 3
		},
		{
			label: "ทันตกรรม",
			value: 4
		}
	];

	listRadio2: IRadio[] = [
		{
			label: "อุบัติเหตุในงาน",
			value: 1
		},
		{
			label: "อุบัติเหตุนอกงาน",
			value: 2
		}
	];
	listRadio3: IRadio[] = [
		{
			label: "ละเมิด",
			value: 1
		},
		{
			label: "ไม่ละเมิด",
			value: 2
		}
	];
	listRadio4: IRadio[] = [
		{
			label: "อุบัติเหตุครั้งแรกครั้งเดียว",
			value: 1
		},
		{
			label: "อุบัติเหตุ พรบ.",
			value: 2
		}
	];

	officeHoursOption: any[] = [
		{ id: 1, value: "นอกเวลา", data: 1 },
		{ id: 2, value: "ในเวลา", data: 2 }
	];

	constructor(private matDialog: MatDialog) {
		super();
	}

	ngOnInit() {
		this.handleChangeSelectedHospital();
		this.handleChangeSelectedMedicalType();
		if (this.isCreateMode) {
			this.opdInWorkFormControl.controls.cause_treatment.patchValue(1);
			this.opdInWorkFormControl.controls.office_hours.patchValue(1);
		}
	}

	renderHospitalName(hospitalId: number) {
		const findHospital = this.searchHospitalOption.find((e: any) => e.id === hospitalId);
		if (findHospital) {
			return findHospital.title;
		}
		return "";
	}

	renderOfficeHoursName(office_hours: number) {
		const findOfficeHours = this.officeHoursOption.find((e: any) => e.id === office_hours);
		if (findOfficeHours) {
			return findOfficeHours.value;
		}
		return "";
	}

	renderTreatmentName(causeTreatment: number) {
		const findTreastment = this.treatmentOption.find((e: any) => e.id === causeTreatment);
		if (findTreastment) {
			return findTreastment.value;
		}
		return "";
	}

	handleChangeSelectedHospital() {
		this.opdInWorkFormControl.controls.hospital_id.valueChanges.subscribe((value: any) => {
			const { hospital_type } = this.opdInWorkFormControl.controls;
			const findHospitalData = this.searchHospitalOption.find((e: any) => e.id === value);
			if (findHospitalData) {
				hospital_type.patchValue(findHospitalData.typeName);
			}
		});
	}
	handleChangeSelectedMedicalType() {
		this.opdInWorkFormControl.controls.type_medical.valueChanges.subscribe((value: any) => {
			const { accident_type, infringe, special_accident } = this.opdInWorkFormControl.controls;
			if (value === 2) {
				this.isAccidentType = true;
				this.isKidneyType = false;
				this.isDentistryType = false;
			} else if (value === 3) {
				this.isKidneyType = true;
				this.isAccidentType = false;
				this.isDentistryType = false;
			} else if (value === 4) {
				this.isKidneyType = false;
				this.isAccidentType = false;
				this.isDentistryType = true;
			} else {
				this.isKidneyType = false;
				this.isAccidentType = false;
				this.isDentistryType = false;
			}

			if (value === 2) {
				if (!accident_type.value) accident_type.patchValue(1);
				if (!infringe.value) infringe.patchValue(1);
				if (!special_accident.value) special_accident.patchValue(1);
			} else {
				accident_type.patchValue(null);
				infringe.patchValue(null);
				special_accident.patchValue(null);
			}
		});
	}
	openAddRequisition(mode: string, rowData?: any, index: number = -1) {
		this.matDialog
			.open(AddReceiptFormModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					isCreateMode: mode === "create",
					isViewMode: mode === "view",
					isEditMode: mode === "edit",
					editIndex: index,
					rowData,
					docReceiveDate: formatLocalDate(this.opdInWorkFormControl.controls.doc_receive_date.getRawValue() || ""),
					receiptInfoList: this.receiptInfoList,
					isInvoice: this.isInvoice
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const { data, isEditMode, isRemoveFromList } = response;
					if (data) {
						if (isEditMode) {
							if (index !== -1) this.receiptInfoList[index] = { ...data, id: rowData?.id };
						} else {
							this.receiptInfoList.push({ ...data });
						}
						this.calculateTotalAllAmount();
					}
					if (isRemoveFromList) {
						this.onRemoveFromListEvent(index);
					}
					this.autoDefaultMinReceiptDate();
				}
			});
	}

	onRemoveFromListEvent(index: number) {
		this.removeFromListEvent.emit(index);
	}

	calculateTotalAllAmount() {
		const { sum_amount, doctor_fees, expense_account, amount_receipt, sum_dialysis, count_dialysis, dentistry_amount } =
			this.opdInWorkFormControl.controls;
		const sumAllAmount = this.receiptInfoList.reduce(
			(result: any, currentValue: any) => {
				result.sumAmount += currentValue.receipt_amount;
				result.doctorFees += currentValue.doctor_fees;
				result.expenseAccount += currentValue.expense_account;
				result.sumKidney += currentValue.dialysis_fee;
				result.sumCountKidney += currentValue.count_dialysis;
				result.sumDentistryAmount += currentValue.dentistry_fee;
				return result;
			},
			{
				sumAmount: 0,
				doctorFees: 0,
				expenseAccount: 0,
				sumKidney: 0,
				sumCountKidney: 0,
				sumDentistryAmount: 0
			}
		);
		sum_amount.patchValue(sumAllAmount.sumAmount);
		doctor_fees.patchValue(sumAllAmount.doctorFees);
		expense_account.patchValue(sumAllAmount.expenseAccount);
		amount_receipt.patchValue(this.receiptInfoList.length);
		sum_dialysis.patchValue(sumAllAmount.sumKidney);
		count_dialysis.patchValue(sumAllAmount.sumCountKidney);
		dentistry_amount.patchValue(sumAllAmount.sumDentistryAmount);
	}

	autoDefaultMinReceiptDate() {
		let minDate = this.currentDate;
		this.receiptInfoList.forEach(item => {
			if (item.receipt_date && isBefore(minDate, item.receipt_date)) {
				minDate = item.receipt_date;
			}
		});
		this.opdInWorkFormControl.controls.admitted_date.patchValue(minDate);
	}
}
