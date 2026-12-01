import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IPatientReferral } from "../../interfaces/http/IPatientReferral";

export class PatientReferralViewModel extends ConcurrencyRequest {
	id: string;
	admitted_date: string;
	amount: number;
	citizen_id: string;
	create_date: string;
	discharged_date: string;
	employee_id: string;
	forwarding_person: number;
	forwarding_number: string;
	hospital_name: string;
	hospital_type: string;
	hospital_type_text: string;
	issue_date: string;
	name: string;
	reason: string;
	status_referral: number;
	is_requisition: boolean;
	status_requisition: number;
	admin_created: string;
	referral_type: number;

	static mapFromHttpModel(httpData: IPatientReferral): PatientReferralViewModel {
		const viewData = new PatientReferralViewModel();

		viewData.id = httpData.id;
		viewData.admitted_date = httpData.admitted_date;
		viewData.amount = httpData.amount;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.create_date = httpData.create_date;
		viewData.discharged_date = httpData.discharged_date;
		viewData.employee_id = httpData.employee_id;
		viewData.forwarding_person = httpData.forwarding_person;
		viewData.forwarding_number = httpData.forwarding_number;
		viewData.hospital_name = httpData.hospital_name;
		viewData.hospital_type = httpData.hospital_type;
		viewData.hospital_type_text = httpData.hospital_type_text;
		viewData.issue_date = httpData.issue_date;
		viewData.name = httpData.name;
		viewData.reason = httpData.reason;
		viewData.status_referral = httpData.status_referral;
		viewData.is_requisition = httpData.is_requisition;
		viewData.status_requisition = httpData.status_requisition;
		viewData.admin_created = httpData.admin_created;
		viewData.referral_type = httpData.referral_type;

		return viewData;
	}
}
