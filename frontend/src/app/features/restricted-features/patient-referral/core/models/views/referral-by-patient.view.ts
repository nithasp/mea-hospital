import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { ForwardingPerson, IReferralByPatient } from "../../interfaces/http/IReferralByPatient";

import { ReferralViewModel } from "./referral.view";

export class ReferralByPatientViewModel extends ConcurrencyRequest {
	create_date: string;
	employee_id: number;
	forwarding_person: ForwardingPerson;
	forwarding_number: string;
	id: number;
	issue_date: string;
	name: string;
	relationships: string;
	relationships_text: string;
	status_referral: number;
	status_requisition: number;
	is_requisition: boolean;
	requisition_id: number;
	requisition_type: number;

	referral_type: number;
	referral_type_name: string;

	static mapFromHttpModel(httpData: IReferralByPatient): ReferralByPatientViewModel {
		const viewData = new ReferralByPatientViewModel();

		viewData.create_date = httpData.create_date;
		viewData.employee_id = httpData.employee_id;
		viewData.forwarding_person = httpData.forwarding_person;
		viewData.forwarding_number = httpData.forwarding_number;
		viewData.id = httpData.id;
		viewData.issue_date = httpData.issue_date;
		viewData.name = httpData.name;
		viewData.relationships = httpData.relationships;
		viewData.relationships_text = httpData.relationships_text;
		viewData.status_referral = httpData.status_referral;
		viewData.status_requisition = httpData.status_requisition;
		viewData.is_requisition = httpData.is_requisition;
		viewData.requisition_id = httpData.requisition_id;
		viewData.requisition_type = httpData.requisition_type;

		viewData.referral_type = httpData.referral_type;
		viewData.referral_type_name = httpData.referral_type_name;

		return viewData;
	}

	static mapFromReferralViewModel(modelData: ReferralViewModel): ReferralByPatientViewModel {
		const viewData = new ReferralByPatientViewModel();

		viewData.create_date = modelData.create_date;
		viewData.employee_id = modelData.employee_id ? Number(modelData.employee_id) : 0;
		if (modelData.forwarding_person) {
			viewData.forwarding_person = {
				id: modelData.forwarding_person,
				name:
					modelData.forwarding_person === 1 ? "พนักงาน" : modelData.forwarding_person === 2 ? "ครอบครัว" : "บุคคลภายนอก"
			};
		}
		viewData.forwarding_number = modelData.forwarding_number;
		viewData.id = modelData.id;
		viewData.issue_date = modelData.issue_date;
		viewData.name = modelData.name;
		viewData.relationships = modelData.relationships.toString();
		viewData.relationships_text = modelData.relationships_text;
		viewData.status_referral = modelData.status_referral;
		viewData.status_requisition = modelData.status_requisition;
		viewData.is_requisition = modelData.is_requisition;
		viewData.requisition_id = modelData.requisition_id;
		viewData.requisition_type = modelData.requisition_type;

		viewData.referral_type = modelData.referral_type;
		viewData.referral_type_name = modelData.referral_type_name;

		return viewData;
	}
}
