import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IReferralSubDetail } from "../../interfaces/http/IReferralSubDetail";

export class ReferralSubDetailViewModel extends ConcurrencyRequest {
	admitted_date: string;
	amount: number;
	citizen_id: string;
	create_date: string;
	discharged_date: string;
	employee_id: string;
	forwarding_id: number;
	forwarding_number: string;
	forwarding_person: string;
	hospital_code: string;
	hospital_id: number;
	hospital_name: string;
	hospital_type: string;
	id: number;
	issue_date: string;
	name: string;
	patient_type: number;
	reason: string;
	relationships: string;
	status_referral: number;

	static mapFromHttpModel(httpData: IReferralSubDetail): ReferralSubDetailViewModel {
		const viewData = new ReferralSubDetailViewModel();

		viewData.admitted_date = httpData.admitted_date;
		viewData.amount = httpData.amount;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.create_date = httpData.create_date;
		viewData.discharged_date = httpData.discharged_date;
		viewData.employee_id = httpData.employee_id;
		viewData.forwarding_id = httpData.forwarding_id;
		viewData.forwarding_number = httpData.forwarding_number;
		viewData.forwarding_person = httpData.forwarding_person;
		viewData.hospital_code = httpData.hospital_code;
		viewData.hospital_id = httpData.hospital_id;
		viewData.hospital_name = httpData.hospital_name;
		viewData.hospital_type = httpData.hospital_type;
		viewData.id = httpData.id;
		viewData.issue_date = httpData.issue_date;
		viewData.name = httpData.name;
		viewData.patient_type = httpData.patient_type;
		viewData.reason = httpData.reason;
		viewData.relationships = httpData.relationships;
		viewData.status_referral = httpData.status_referral;

		return viewData;
	}
}
