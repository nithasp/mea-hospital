import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IEmployee } from "../../interfaces/http/IEmployee";
import { IPatient } from "../../interfaces/http/IPatient";
import { IReferral } from "../../interfaces/http/IReferral";

export class ReferralViewModel extends ConcurrencyRequest {
	actual_paid: number;
	admitted_date: string;
	amount: number;
	citizen_id: string;
	create_date: string;
	discharged_date: string;
	employee: IEmployee;
	employee_id: string;
	forwarding_number: string;
	forwarding_person: number;
	hospital_code: string;
	hospital_id: number;
	hospital_name: string;
	hospital_type: number;
	hospital_type_text: string;
	id: number;
	issue_date: string;
	name: string;
	patient: IPatient;
	patient_type: number;
	reason: string;
	referral_type: number;
	relationships: number;
	relationships_text: string;
	status_referral: number;
	status_requisition: number;

	installments: number;
	reason_installment: string;
	is_requisition: boolean;
	requisition_id: number;
	requisition_type: number;

	referral_type_name: string;

	static mapFromHttpModel(httpData: IReferral): ReferralViewModel {
		const viewData = new ReferralViewModel();

		viewData.actual_paid = httpData.actual_paid;
		viewData.admitted_date = httpData.admitted_date;
		viewData.amount = httpData.amount;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.create_date = httpData.create_date;
		viewData.discharged_date = httpData.discharged_date;
		viewData.employee = httpData.employee;
		viewData.employee_id = httpData.employee_id;
		viewData.forwarding_number = httpData.forwarding_number;
		viewData.forwarding_person = httpData.forwarding_person;
		viewData.hospital_code = httpData.hospital_code;
		viewData.hospital_id = httpData.hospital_id;
		viewData.hospital_name = httpData.hospital_name;
		viewData.hospital_type = httpData.hospital_type;

		viewData.hospital_type_text = httpData.hospital_type_text;
		viewData.id = httpData.id;
		viewData.issue_date = httpData.issue_date;
		viewData.name = httpData.name;
		viewData.patient = httpData.patient;
		viewData.patient_type = httpData.patient_type;
		viewData.reason = httpData.reason;
		viewData.referral_type = httpData.referral_type;
		viewData.referral_type_name = httpData.referral_type_name;
		viewData.relationships = httpData.relationships;
		viewData.relationships_text = httpData.relationships_text;
		viewData.status_referral = httpData.status_referral;
		viewData.status_requisition = httpData.status_requisition;

		viewData.installments = httpData.installments;
		viewData.reason_installment = httpData.reason_installment;
		viewData.is_requisition = httpData.is_requisition;
		viewData.requisition_id = httpData.requisition_id;
		viewData.requisition_type = httpData.requisition_type;

		return viewData;
	}
}
