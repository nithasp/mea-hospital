import { formatPhoneNumber, formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IEmployee } from "../../interfaces/http/IEmployee";
import { IPatient } from "../../interfaces/http/IPatient";
import { IPatientSearch } from "../../interfaces/http/IPatientSearch";

export class PatientSearchViewModel extends ConcurrencyRequest {
	employee: IEmployee;
	patient: IPatient;

	static mapFromHttpModel(httpData: IPatientSearch): PatientSearchViewModel {
		const viewData = new PatientSearchViewModel();

		viewData.employee = httpData.employee;
		if (httpData.employee && httpData.employee.mobile) {
			viewData.employee.mobile = formatPhoneNumber(httpData.employee.mobile);
		}
		if (httpData.employee && httpData.employee.citizen_id) {
			viewData.employee.citizen_id = formatThaiCitizenID(httpData.employee.citizen_id);
		}

		viewData.patient = httpData.patient;
		if (httpData.patient && httpData.patient.mobile) {
			viewData.patient.mobile = formatPhoneNumber(httpData.patient.mobile);
		}
		if (httpData.patient && httpData.patient.citizen_id) {
			viewData.patient.citizen_id = formatThaiCitizenID(httpData.patient.citizen_id);
		}

		return viewData;
	}
}
