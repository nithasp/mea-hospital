import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IEmployee } from "../../interfaces/http/IEmployee";
import { IPatient } from "../../interfaces/http/IPatient";
import { IReferralDetail } from "../../interfaces/http/IReferralDetail";

export class ReferralDetailViewModel extends ConcurrencyRequest {
	employee: IEmployee;
	patient: IPatient;

	static mapFromHttpModel(httpData: IReferralDetail): ReferralDetailViewModel {
		const viewData = new ReferralDetailViewModel();

		viewData.employee = httpData.employee;
		viewData.patient = httpData.patient;

		return viewData;
	}
}
