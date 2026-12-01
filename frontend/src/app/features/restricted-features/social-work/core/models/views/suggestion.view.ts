import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";
import { EmployeeViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/employee.view";
import { PatientViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/patient.view";

import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IDropdownItem } from "../../interfaces/http/IDropdownItem";
import { ISuggestion } from "../../interfaces/http/ISuggestion";

export class SuggestionViewModel extends ConcurrencyRequest {
	amount: number;
	citizen_id: string;
	created_date: string;
	created_name: string;
	detail: string;
	id: number;
	name: string;
	suggestion_date: string;
	suggestion_type: IDropdownItem;
	suggestion_type_id: number;
	suggestion_type_name: string;
	forwarding_person: number;
	forwarding_person_text: string;
	patient_code: string;
	status: number;

	employee: IEmployee;
	patient: IPatient;
	static mapFromHttpModel(httpData: ISuggestion): SuggestionViewModel {
		const viewData = new SuggestionViewModel();

		viewData.amount = httpData.amount;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.created_date = httpData.created_date;
		viewData.created_name = httpData.suggestion_date;
		viewData.detail = httpData.detail;
		viewData.id = httpData.id;
		viewData.name = httpData.name;
		viewData.suggestion_date = httpData.suggestion_date;
		viewData.suggestion_type = httpData.suggestion_type;
		if (httpData.suggestion_type) {
			viewData.suggestion_type_id = httpData.suggestion_type.id;
			viewData.suggestion_type_name = httpData.suggestion_type.name;
		}
		viewData.forwarding_person = httpData.forwarding_person;
		viewData.forwarding_person_text = httpData.forwarding_person_text;
		viewData.patient_code = httpData.patient_code;
		viewData.status = httpData.status;
		viewData.forwarding_person_text = httpData.forwarding_person_text;
		viewData.forwarding_person_text = httpData.forwarding_person_text;
		viewData.employee = EmployeeViewModel.mapFromHttpModel(httpData.employee);
		viewData.patient = PatientViewModel.mapFromHttpModel(httpData.patient);

		return viewData;
	}
}
