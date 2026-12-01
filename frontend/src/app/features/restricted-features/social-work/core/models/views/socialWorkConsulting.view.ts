import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";
import { EmployeeViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/employee.view";
import { PatientViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/patient.view";

import { formatLocalDate } from "@shared/functions/date.functions";
import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { ISuggestion } from "../../interfaces/http/ISuggestion";

export class SocialWorkConsultingViewModel extends ConcurrencyRequest {
	amount: number;
	citizen_id: string;
	created_date: string; // TODO: date type
	created_name: string;
	detail: string;
	id: number;
	name: string;
	suggestion_date: string; // TODO: date type
	suggestion_type_id: number;
	suggestion_type_name: string;
	// TODO: update text from get suggestion list
	forwarding_person: number;
	forwarding_person_text: string;
	patient_code: string;
	status: number;

	employee: IEmployee;
	patient: IPatient;

	static mapFromHttpModel(httpData: ISuggestion): SocialWorkConsultingViewModel {
		const viewData = new SocialWorkConsultingViewModel();

		viewData.amount = httpData.amount;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.created_date = httpData.created_date ? formatLocalDate(httpData.created_date) : ""; // TODO: date type
		viewData.created_name = httpData.created_name;
		viewData.detail = httpData.detail;
		viewData.id = httpData.id;
		viewData.name = httpData.name;
		viewData.suggestion_date = httpData.suggestion_date ? formatLocalDate(httpData.suggestion_date) : ""; // TODO: date type
		if (httpData.suggestion_type) {
			viewData.suggestion_type_id = httpData.suggestion_type.id;
			viewData.suggestion_type_name = httpData.suggestion_type.name;
		}
		viewData.forwarding_person = httpData.forwarding_person;
		viewData.forwarding_person_text = httpData.forwarding_person_text;
		viewData.patient_code = httpData.patient_code;
		viewData.status = httpData.status;

		viewData.employee = EmployeeViewModel.mapFromHttpModel(httpData.employee);

		viewData.patient = PatientViewModel.mapFromHttpModel(httpData.patient);

		return viewData;
	}
}
