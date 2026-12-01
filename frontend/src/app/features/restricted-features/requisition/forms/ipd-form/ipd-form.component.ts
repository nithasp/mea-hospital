import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	formatLocalDate,
	formatToThaiDate,
	getCurrentDateTime,
	getTomorrowLastYears,
	isAfter,
	isBefore
} from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

import { IpdForm } from "../../core/models/forms/ipd.form";

@Component({
	selector: "app-ipd-form",
	templateUrl: "./ipd-form.component.html",
	styleUrls: ["./ipd-form.component.scss"]
})
export class IpdFormComponent extends BaseComponent implements OnInit {
	@Input() ipdFormControl: FormGroup<IpdForm> | FormGroup<IpdForm>;
	@Input() searchHospitalOption: any;
	@Input() isCreateMode: boolean;
	@Input() isViewMode: boolean;
	@Input() isEditMode: boolean;
	@Input() isInvoice: boolean;

	isAccidentType: boolean = true;
	formatLocalDate = formatLocalDate;
	numberToCurrency = numberToCurrency;

	treatmentOption: any[] = [
		{ id: 1, value: "เบิกค่ารักษา", data: 1 },
		{ id: 2, value: "รพ.กฟน.ส่ง", data: 2 }
	];

	officeHoursOption: any[] = [
		{ id: 1, value: "นอกเวลา", data: 1 },
		{ id: 2, value: "ในเวลา", data: 2 }
	];

	listRadio1: IRadio[] = [
		{
			label: "เจ็บป่วย",
			value: 1
		},
		{
			label: "อุบัติเหตุ",
			value: 2
		}
	];
	listRadio2: IRadio[] = [
		{
			label: "ในงาน",
			value: 1
		},
		{
			label: "นอกงาน",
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

	docReceiveDate: string | null = null;
	minReceiptDate: string | null = null;
	currentDate = getCurrentDateTime();
	currentDateLastYear = getTomorrowLastYears(this.currentDate);

	formatToThaiDate = formatToThaiDate;

	ngOnInit() {
		this.handleChangeSelectedHospital();
		this.handleSelectedAccidentType();
		this.handleChangeDocReceiveDate();

		if (this.isViewMode) {
			this.ipdFormControl.controls.special_accident.disable();
			this.ipdFormControl.controls.instalment.disable();
		}

		// NOTE: if has default doc_receive_date, then get validate date for receipt_date
		if (this.ipdFormControl.controls.doc_receive_date.value) {
			const docReceiveDate = formatLocalDate(this.ipdFormControl.controls.doc_receive_date.value);
			this.docReceiveDate = docReceiveDate;
			this.minReceiptDate = getTomorrowLastYears(docReceiveDate);
		}
	}

	renderTreatmentName(causeTreatment: number) {
		const findTreastment = this.treatmentOption.find((e: any) => e.id === causeTreatment);
		if (findTreastment) {
			return findTreastment.value;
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

	handleChangeSelectedHospital() {
		this.ipdFormControl.controls.hospital_id.valueChanges.subscribe((value: any) => {
			const { hospital_type } = this.ipdFormControl.controls;
			const findHospitalData = this.searchHospitalOption.find((e: any) => e.id === value);
			if (findHospitalData) {
				hospital_type.patchValue(findHospitalData.typeName);
			}
		});
	}

	handleSelectedAccidentType() {
		this.ipdFormControl.controls.type_medical.valueChanges.subscribe((value: any) => {
			if (value === 2) {
				this.isAccidentType = true;
			} else {
				this.isAccidentType = false;
			}
		});
	}

	handleChangeDocReceiveDate() {
		this.ipdFormControl.controls.doc_receive_date.valueChanges.subscribe(value => {
			if (value) {
				const docReceiveDate = formatLocalDate(value);
				this.docReceiveDate = docReceiveDate;
				this.minReceiptDate = getTomorrowLastYears(docReceiveDate);

				if (this.ipdFormControl.controls.receipt_date.getRawValue()) {
					this.ipdFormControl.controls.receipt_date.markAsTouched();
				}
			} else {
				this.docReceiveDate = null;
				this.minReceiptDate = null;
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
