import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";

import { IHospital } from "./IHospital";

export interface IRequisition {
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
}
