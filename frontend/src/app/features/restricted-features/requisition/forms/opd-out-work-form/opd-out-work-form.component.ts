import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	formatLocalDate,
	formatToThaiDate,
	getCurrentDateTime,
	getTomorrowLastYears,
	getWeekdayFromDate,
	getYearNumberFromDate,
	isAfter,
	isBefore,
	isTimeBetween
} from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";

import { OpdOutWorkForm } from "../../core/models/forms/opd-out-work.form";

@Component({
	selector: "app-opd-out-work-form",
	templateUrl: "./opd-out-work-form.component.html",
	styleUrls: ["./opd-out-work-form.component.scss"]
})
export class OpdOutWorkFormComponent extends BaseComponent implements OnInit {
	@Input() opdOutWorkFormControl: FormGroup<OpdOutWorkForm> | FormGroup<OpdOutWorkForm>;
	@Input() searchHospitalOption: any;
	@Input() isCreateMode: boolean;
	@Input() isViewMode: boolean;
	@Input() isEditMode: boolean;
	@Input() isInvoice: boolean;

	treatmentOption: any[] = [
		{ id: 1, value: "เบิกค่ารักษา", data: 1 },
		{ id: 2, value: "รพ.กฟน.ส่ง", data: 2 }
	];

	docReceiveDate: string | null = null;
	minReceiptDate: string | null = null;
	isWorkDay: boolean | null = null;
	currentDate = getCurrentDateTime();
	currentDateLastYear = getTomorrowLastYears(this.currentDate);
	formatLocalDate = formatLocalDate;
	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	ngOnInit() {
		this.handleChangeSelectedHospital();
		this.handleChangeDocReceiveDate();
		this.handleChangeAdmittedDate();
		this.handleCheckBackPayment();
		this.handleChangeServiceTime();

		// NOTE: if has default doc_receive_date, then get validate date for receipt_date
		if (this.opdOutWorkFormControl.controls.doc_receive_date.value) {
			const docReceiveDate = formatLocalDate(this.opdOutWorkFormControl.controls.doc_receive_date.value);
			this.docReceiveDate = docReceiveDate;
			this.minReceiptDate = getTomorrowLastYears(docReceiveDate);
		}
	}

	renderHospitalName(hospitalId: number) {
		const findHospital = this.searchHospitalOption.find((e: any) => e.id === hospitalId);
		if (findHospital) {
			return findHospital.title;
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

	handleChangeAdmittedDate() {
		this.opdOutWorkFormControl.controls.admitted_date.valueChanges.subscribe((value: any) => {
			if (value) {
				this.opdOutWorkFormControl.controls.receipt_date.patchValue(value);

				this.checkWorkDay(value);
			}
		});
	}
	checkWorkDay(value: any) {
		const weekDay = getWeekdayFromDate(value);
		this.isWorkDay = [0, 1, 2, 3, 4].includes(weekDay);
		this.checkTimeInWork(this.opdOutWorkFormControl.controls.service_time.value);
	}

	handleChangeServiceTime() {
		this.opdOutWorkFormControl.controls.service_time.valueChanges.subscribe((value: any) => {
			this.checkTimeInWork(value);
			this.opdOutWorkFormControl.controls.service_time.markAsTouched();
		});
	}
	checkTimeInWork(time: string | null) {
		if (time) {
			if (this.isWorkDay) {
				const isInWork = isTimeBetween(time, "07:29", "15:31");
				if (isInWork) {
					this.opdOutWorkFormControl.controls.service_time.setErrors({ min: true });
				} else {
					this.opdOutWorkFormControl.controls.service_time.setErrors(null);
				}
			} else this.opdOutWorkFormControl.controls.service_time.setErrors(null);
		} else {
			this.opdOutWorkFormControl.controls.service_time.setErrors({ required: true });
		}
	}

	handleChangeSelectedHospital() {
		this.opdOutWorkFormControl.controls.hospital_id.valueChanges.subscribe((value: any) => {
			const { hospital_type } = this.opdOutWorkFormControl.controls;
			const findHospitalData = this.searchHospitalOption.find((e: any) => e.id === value);
			if (findHospitalData) {
				hospital_type.patchValue(findHospitalData.typeName);
			}
		});
	}

	handleChangeDocReceiveDate() {
		this.opdOutWorkFormControl.controls.doc_receive_date.valueChanges.subscribe(value => {
			console.log("doc_receive_date change value >>>", value);
			if (value) {
				const docReceiveDate = formatLocalDate(value);
				this.docReceiveDate = docReceiveDate;
				this.minReceiptDate = getTomorrowLastYears(docReceiveDate);

				if (this.opdOutWorkFormControl.controls.receipt_date.getRawValue()) {
					this.opdOutWorkFormControl.controls.receipt_date.markAsTouched();
				}
			} else {
				this.docReceiveDate = null;
				this.minReceiptDate = null;
			}

			// NOTE: for handleCheckBackPayment
			const { admitted_date } = this.opdOutWorkFormControl.controls;
			if (value && admitted_date.value) {
				const docReceiveYear = getYearNumberFromDate(value.toString());
				const admittedYear = getYearNumberFromDate(admitted_date.value.toString());

				if (admittedYear < docReceiveYear) {
					this.opdOutWorkFormControl.controls.back_payment.patchValue(true);
				} else {
					this.opdOutWorkFormControl.controls.back_payment.patchValue(false);
				}
			} else {
				this.opdOutWorkFormControl.controls.back_payment.patchValue(null);
			}
		});
	}

	handleCheckBackPayment() {
		// this.opdOutWorkFormControl.controls.doc_receive_date.valueChanges.subscribe(value => {
		// 	const { admitted_date } = this.opdOutWorkFormControl.controls;
		// 	if (value && admitted_date.value) {
		// 		const docReceiveYear = getYearNumberFromDate(value.toString());
		// 		const admittedYear = getYearNumberFromDate(admitted_date.value.toString());

		// 		if (admittedYear < docReceiveYear) {
		// 			this.opdOutWorkFormControl.controls.back_payment.patchValue(true);
		// 		} else {
		// 			this.opdOutWorkFormControl.controls.back_payment.patchValue(false);
		// 		}
		// 	} else {
		// 		this.opdOutWorkFormControl.controls.back_payment.patchValue(null);
		// 	}
		// });

		this.opdOutWorkFormControl.controls.admitted_date.valueChanges.subscribe(value => {
			const { doc_receive_date } = this.opdOutWorkFormControl.controls;
			if (value && doc_receive_date.value) {
				const docReceiveYear = getYearNumberFromDate(doc_receive_date.value.toString());
				const admittedYear = getYearNumberFromDate(value.toString());

				if (admittedYear < docReceiveYear) {
					this.opdOutWorkFormControl.controls.back_payment.patchValue(true);
				} else {
					this.opdOutWorkFormControl.controls.back_payment.patchValue(false);
				}
			} else {
				this.opdOutWorkFormControl.controls.back_payment.patchValue(null);
			}
		});
	}

	getErrorInvalidDateText(date: string | Date | null): string {
		if (!date || !this.minReceiptDate || !this.docReceiveDate) return "";
		const dateWithFormat = formatLocalDate(date);
		const isReceiptExpired = isAfter(dateWithFormat, this.minReceiptDate);
		const isReceiptFuture = isBefore(dateWithFormat, this.docReceiveDate);
		if (isReceiptExpired) return "ใบเสร็จนี้หมดอายุแล้ว";
		if (isReceiptFuture) return "วันที่ออกใบเสร็จ ต้องน้อยกว่าหรือเท่ากับ วันที่รับเอกสาร";
		return "";
	}
}
