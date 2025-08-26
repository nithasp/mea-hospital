import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";
import { EmployeeViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/employee.view";
import { PatientViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/patient.view";
import { PatientSearchViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/patient-search.view";

import { formatLocalDate } from "@shared/functions/date.functions";

import { ipdFormModel } from "../forms/ipd.form";
import { OpdInWorkFormModel } from "../forms/opd-in-work.form";
import { OpdOutWorkFormModel } from "../forms/opd-out-work.form";

export class RequisitionPayload {
	// OPD main (Sick type)
	id: number;
	employee: IEmployee;
	patient: IPatient;
	type_requisition: number;
	doc_receive_date: string | Date;
	admitted_date: string | Date;
	cause_treatment: number;
	office_hours: number;
	hospital_id: number;
	amount_receipt: number;
	type_medical: number;
	sum_amount: number | null;
	doctor_fees: number | null;
	expense_account: number | null;
	referralNote_id: number;
	isInvoice: boolean;
	receipts: any[];
	medical_fee_diseases: any[];
	devices: any[];
	receipt_no: string;
	receipt_date: string | Date;
	service_time: string;
	back_payment: boolean;
	dentistry_amount: number | null;
	withdrawn_funds: number;
	balance_amount: number;
	receipt_amount: number | null;
	available_funds: number | null;
	discharged_date: string | Date;
	accident_type: number;
	infringe: number;
	special_accident: number;
	expense_fees: number | null;
	sleeping_count: number | null;
	expense_icu_fees: number | null;
	sleeping_icu_count: number | null;
	service_fees: number | null;
	instalment: boolean;
	sum_dialysis: number | null;
	count_dialysis: number | null;

	static mapFromOpdInWorkFormModel(formData: OpdInWorkFormModel): RequisitionPayload {
		const payload = new RequisitionPayload();
		payload.id = formData.id;
		payload.doc_receive_date = formData.doc_receive_date ? formatLocalDate(formData.doc_receive_date) : "";
		payload.admitted_date = formData.admitted_date ? formatLocalDate(formData.admitted_date) : "";
		payload.cause_treatment = formData.cause_treatment;
		payload.office_hours = formData.office_hours;
		payload.hospital_id = formData.hospital_id;
		payload.amount_receipt = formData.amount_receipt;
		payload.type_medical = formData.type_medical;
		payload.sum_amount = formData.sum_amount;
		payload.doctor_fees = formData.doctor_fees;
		payload.expense_account = formData.expense_account;
		payload.accident_type = formData.accident_type;
		payload.infringe = formData.infringe;
		payload.special_accident = formData.special_accident;
		payload.sum_dialysis = formData.sum_dialysis;
		payload.count_dialysis = formData.count_dialysis;
		payload.dentistry_amount = formData.dentistry_amount;
		return payload;
	}

	static mapFromOpdOutWorkFormModel(formData: OpdOutWorkFormModel): RequisitionPayload {
		const payload = new RequisitionPayload();
		payload.id = formData.id;
		payload.doc_receive_date = formData.doc_receive_date ? formatLocalDate(formData.doc_receive_date) : "";
		payload.admitted_date = formData.admitted_date ? formatLocalDate(formData.admitted_date) : "";
		payload.cause_treatment = formData.cause_treatment;
		payload.receipt_no = formData.receipt_no;
		payload.receipt_date = formData.receipt_date ? formatLocalDate(formData.receipt_date) : "";
		payload.service_time = formData.service_time;
		payload.hospital_id = formData.hospital_id;
		payload.back_payment = formData.back_payment;
		payload.dentistry_amount = formData.dentistry_amount;
		payload.withdrawn_funds = formData.withdrawn_funds;
		payload.balance_amount = formData.balance_amount;
		payload.receipt_amount = formData.receipt_amount;
		payload.available_funds = formData.available_funds;

		return payload;
	}

	static mapFromIpdFormModel(formData: ipdFormModel): RequisitionPayload {
		const payload = new RequisitionPayload();
		payload.id = formData.id;
		payload.doc_receive_date = formData.doc_receive_date ? formatLocalDate(formData.doc_receive_date) : "";
		payload.admitted_date = formData.admitted_date ? formatLocalDate(formData.admitted_date) : "";
		payload.discharged_date = formData.discharged_date ? formatLocalDate(formData.discharged_date) : "";
		payload.cause_treatment = formData.cause_treatment;
		payload.receipt_no = formData.receipt_no;
		payload.receipt_date = formData.receipt_date ? formatLocalDate(formData.receipt_date) : "";
		payload.office_hours = formData.office_hours;
		payload.hospital_id = formData.hospital_id;
		payload.type_medical = formData.type_medical;
		payload.accident_type = formData.accident_type;
		payload.infringe = formData.infringe;
		payload.special_accident = formData.special_accident_boolean ? 2 : 0;
		payload.expense_fees = formData.expense_fees;
		payload.sleeping_count = formData.sleeping_count;
		payload.doctor_fees = formData.doctor_fees;
		payload.expense_icu_fees = formData.expense_icu_fees;
		payload.sleeping_icu_count = formData.sleeping_icu_count;
		payload.service_fees = formData.service_fees;
		payload.sum_amount = formData.sum_amount;
		payload.expense_account = formData.expense_account;
		payload.instalment = formData.instalment;

		return payload;
	}

	mapEmployeeAndPatient(dataPatientAndEmployee: PatientSearchViewModel) {
		this.employee = EmployeeViewModel.mapFromHttpModel(dataPatientAndEmployee.employee);
		if (dataPatientAndEmployee.employee.citizen_id)
			this.employee.citizen_id = dataPatientAndEmployee.employee.citizen_id.replaceAll("-", "");
		if (dataPatientAndEmployee.employee.mobile)
			this.employee.mobile = dataPatientAndEmployee.employee.mobile.replaceAll("-", "");

		this.patient = PatientViewModel.mapFromHttpModel(dataPatientAndEmployee.patient);
		if (dataPatientAndEmployee.patient.citizen_id)
			this.patient.citizen_id = dataPatientAndEmployee.patient.citizen_id.replaceAll("-", "");
		if (dataPatientAndEmployee.patient.mobile)
			this.patient.mobile = dataPatientAndEmployee.patient.mobile.replaceAll("-", "");
	}

	mapReceiptData(data: any[]) {
		this.receipts = data.map(e => ({
			id: e.id,
			receipt_no: e.receipt_no,
			receipt_date: e.receipt_date ? formatLocalDate(e.receipt_date) : "",
			receipt_amount: e.receipt_amount,
			doctor_fees: e.doctor_fees,
			expense_account: e.expense_account,
			dentistry_fee: e.dentistry_fee,
			dialysis_fee: e.dialysis_fee,
			count_dialysis: e.count_dialysis
		}));
	}

	mapMedicalFeeDiseasesData(data: any[]) {
		this.medical_fee_diseases = data.map(e => ({
			id: e.id,
			disease_id: e.disease_id,
			disease_code: e.disease_code,
			disease_name: e.disease_name,
			amount: e.amount
		}));
	}

	mapDevicesData(data: any[]) {
		this.devices = data.map(e => ({
			id: e.id,
			receipt_date: e.receipt_date ? formatLocalDate(e.receipt_date) : "",
			device_id: e.device_id,
			expense_account: e.expense_account
		}));
	}

	setReferralData(referralId: number) {
		this.referralNote_id = referralId;
		this.isInvoice = referralId ? true : false;
	}

	setRequistionType(requistionType: number) {
		this.type_requisition = requistionType;
	}
}
