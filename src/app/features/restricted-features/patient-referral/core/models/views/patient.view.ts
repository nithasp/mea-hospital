import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IPatient } from "../../interfaces/http/IPatient";

export class PatientViewModel extends ConcurrencyRequest {
	address: string;
	age: string;
	citizen_id: string;
	code: string;
	date_die: string;
	forwarding_person: number;
	id: number;
	mobile: string;
	name: string;
	position: string;
	relationshipName: string;
	relationships: number;
	relationships_text: string;

	sex: string;
	status_die: number;
	working_status: string;

	passport_number: string;
	division_id: string;
	division: string;

	static mapFromHttpModel(httpData: IPatient): PatientViewModel {
		const viewData = new PatientViewModel();

		viewData.address = httpData.address;
		viewData.age = httpData.age;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.code = httpData.code;
		viewData.date_die = httpData.date_die;
		viewData.forwarding_person = httpData.forwarding_person;
		viewData.id = httpData.id;
		viewData.mobile = httpData.mobile;
		viewData.name = httpData.name;
		viewData.position = httpData.position;
		viewData.relationshipName = httpData.relationshipName;
		viewData.relationships = httpData.relationships;
		viewData.relationships_text = httpData.relationships_text;
		viewData.sex = httpData.sex;
		viewData.status_die = httpData.status_die;
		viewData.working_status = httpData.working_status;

		viewData.passport_number = httpData.passport_number;
		viewData.division_id = httpData.division_id;
		viewData.division = httpData.division;

		return viewData;
	}
}
