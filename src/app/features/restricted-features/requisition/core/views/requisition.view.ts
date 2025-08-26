import { formatLocalDate } from "@shared/functions/date.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IEmployee } from "../../../patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "../../../patient-referral/core/interfaces/http/IPatient";
import { IHospital } from "../interfaces/http/IHospital";
import { IRequisition } from "../interfaces/http/IRequisition";

export class RequisitionViewModel extends ConcurrencyRequest {
	// opd in work and opd out work
	admin: string;
	admin_area: string;
	admitted_date: string | Date;
	cause_treatment: number;
	created_date: string | Date;
	dentistry_amount: number;
	discharged_date: string | Date;
	doc_receive_date: string | Date;
	doctor_fees: number;
	employee: IEmployee;
	expense_account: number;
	forwarding_id: number;
	forwarding_number: string;
	hospital: IHospital;
	id: number;
	patient: IPatient;
	service_fees: number;
	sum_amount: number;
	sum_dialysis: number;
	type_requisition: number;
	updatedDate: string | Date;
	patient_forwarding_person: number;
	patient_relationship_name: string;
	patient_relationship_text: string;
	employee_id: number;
	employee_code: string;
	patient_name: string;
	hospital_name: string;
	hospital_type: string;
	office_hours: number;
	amount_receipt: number;
	type_medical: number;
	sum_dialysist: number;
	count_dialysist: number;
	// opd out work add more
	receipt_no: string;
	receipt_date: string | Date;
	service_time: string;
	back_payment: boolean;
	withdrawn_funds: number;
	balance_amount: number;
	receipt_amount: number;
	available_funds: number;
	// ipd
	accident_type: number;
	infringe: number;
	special_accident: number;
	special_accident_boolean: boolean | null;
	expense_fees: number | null;
	sleeping_count: number;
	expense_icu_fees: number;
	sleeping_icu_count: number;
	instalment: boolean;
	// add receipt modal
	dentistry_fee: number;
	dialysis_fee: number;
	count_dialysis: number;
	// add medical fee disease
	disease_id: number;
	disease_code: string;
	disease_name: string;
	amount: number;
	// add device
	device_id: number;
	device_name: string;
	device_amount: number;
	period_use: number;
	// referral
	referralNote_id: number;
	isInvoice: boolean;
	static mapFromHttpModel(httpData: IRequisition): RequisitionViewModel {
		const viewData = new RequisitionViewModel();
		// opd in work and opd out work
		viewData.admin = httpData.admin;
		viewData.admin_area = httpData.admin_area;
		viewData.admitted_date = httpData.admitted_date ? formatLocalDate(httpData.admitted_date) : "";
		viewData.cause_treatment = httpData.cause_treatment;
		viewData.created_date = httpData.created_date ? formatLocalDate(httpData.created_date) : "";
		viewData.dentistry_amount = httpData.dentistry_amount;
		viewData.discharged_date = httpData.discharged_date ? formatLocalDate(httpData.discharged_date) : "";
		viewData.doc_receive_date = httpData.doc_receive_date ? formatLocalDate(httpData.doc_receive_date) : "";
		viewData.doctor_fees = httpData.doctor_fees;
		viewData.employee = httpData.employee;
		viewData.expense_account = httpData.expense_account;
		viewData.forwarding_id = httpData.forwarding_id;
		viewData.forwarding_number = httpData.forwarding_number;
		viewData.hospital = httpData.hospital;
		viewData.id = httpData.id;
		viewData.patient = httpData.patient;
		viewData.service_fees = httpData.service_fees;
		viewData.sum_amount = httpData.sum_amount;
		viewData.sum_dialysis = httpData.sum_dialysis;
		viewData.type_requisition = httpData.type_requisition;
		viewData.sum_dialysis = httpData.sum_dialysis;
		viewData.patient_forwarding_person = httpData.patient.forwarding_person;
		viewData.patient_relationship_name = httpData.patient.relationshipName;
		viewData.patient_relationship_text = httpData.patient.relationships_text;
		viewData.employee_id = +httpData.employee.employee_id;
		viewData.employee_code = httpData.employee.employee_code;
		viewData.patient_name = httpData.patient.name;
		viewData.hospital_name = httpData.hospital.name;
		viewData.hospital_type = httpData.hospital.hospital_type.name;
		viewData.office_hours = httpData.office_hours;
		viewData.amount_receipt = httpData.amount_receipt;
		viewData.type_medical = httpData.type_medical;
		viewData.sum_dialysist = httpData.sum_dialysist;
		viewData.count_dialysist = httpData.count_dialysist;
		// opd out work add more
		viewData.receipt_no = httpData.receipt_no;
		viewData.receipt_date = httpData.receipt_date ? formatLocalDate(httpData.receipt_date) : "";
		viewData.service_time = httpData.service_time;
		viewData.back_payment = httpData.back_payment;
		viewData.withdrawn_funds = httpData.withdrawn_funds;
		viewData.balance_amount = httpData.balance_amount;
		viewData.receipt_amount = httpData.receipt_amount;
		viewData.available_funds = httpData.available_funds;
		// ipd
		viewData.accident_type = httpData.accident_type;
		viewData.infringe = httpData.infringe;
		viewData.special_accident = httpData.special_accident;
		viewData.special_accident_boolean =
			httpData.special_accident === 2 ? true : httpData.special_accident === 1 ? false : null;

		viewData.expense_fees = httpData.expense_fees;
		viewData.sleeping_count = httpData.sleeping_count;
		viewData.expense_icu_fees = httpData.expense_icu_fees;
		viewData.sleeping_icu_count = httpData.sleeping_icu_count;
		viewData.instalment = httpData.instalment;
		// add receipt modal
		viewData.dentistry_fee = httpData.dentistry_fee;
		viewData.dialysis_fee = httpData.dialysis_fee;
		viewData.count_dialysis = httpData.count_dialysis;
		// add medical fee disease
		viewData.disease_id = httpData.disease_id;
		viewData.disease_code = httpData.disease_code;
		viewData.disease_name = httpData.disease_name;
		viewData.amount = httpData.amount;
		// add device
		viewData.device_id = httpData.device_id;
		viewData.device_name = httpData.device_name;
		viewData.device_amount = httpData.device_amount;
		viewData.period_use = httpData.period_use;
		// referral
		viewData.referralNote_id = httpData.referralNote_id;
		viewData.isInvoice = httpData.isInvoice;
		return viewData;
	}
}
