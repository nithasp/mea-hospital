import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IPatient } from "../../interfaces/http/IPatient";

export class PatientViewModel extends ConcurrencyRequest {
	code?: string;
	id?: number;
	address: string;
	age: string;
	citizen_id: string;
	forwarding_person: number;
	mobile: string;
	name: string;
	patient_code: string;
	patient_id: number;
	position: string;
	relationships: number;
	sex: string;
	working_status: string;

	static mapFromHttpModel(httpData: IPatient): PatientViewModel {
		const viewData = new PatientViewModel();

		viewData.code = httpData.code;
		viewData.id = httpData.id;
		viewData.address = httpData.address;
		viewData.age = httpData.age;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.forwarding_person = httpData.forwarding_person;
		viewData.mobile = httpData.mobile;
		viewData.name = httpData.name;
		viewData.patient_code = httpData.patient_code;
		viewData.patient_id = httpData.patient_id;
		viewData.position = httpData.position;
		viewData.relationships = httpData.relationships;
		viewData.sex = httpData.sex;
		viewData.working_status = httpData.working_status;

		return viewData;
	}
}
