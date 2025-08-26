import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";

import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { ISocialWorkRegister } from "../../interfaces/http/ISocialWorkRegister";

export class SocialWorkRegisterViewModel extends ConcurrencyRequest {
	social_number: string;
	social_infringe_number: string;
	accident_date: string;
	accident_time: string;
	location: string;
	station: string;
	accident_type: number;
	infringe: boolean;
	admitted_date: string;
	discharged_date: string;
	amount_date: string;
	hospital_id: number;
	hospital_name: string;
	detail: string;
	reason: string;
	evaluation_date: string;
	begin_date_treatment: string;
	end_date_treatment: string;
	symptom: string;
	organs: string;
	rehabilitation: boolean;
	died: boolean;
	cause_death: string;
	impairment: boolean;
	dateRange: IDateRange;
	employee: IEmployee;
	patient: IPatient;

	static mapFromHttpModel(httpData: ISocialWorkRegister): SocialWorkRegisterViewModel {
		const viewData = new SocialWorkRegisterViewModel();

		viewData.social_number = httpData.social_number;
		viewData.social_infringe_number = httpData.social_infringe_number;

		viewData.accident_date = httpData.accident_date;
		viewData.accident_time = httpData.accident_time;
		viewData.location = httpData.location;
		viewData.station = httpData.station;
		viewData.accident_type = httpData.accident_type;
		viewData.infringe = httpData.infringe;
		viewData.admitted_date = httpData.admitted_date;
		viewData.amount_date = httpData.amount_date;
		viewData.hospital_id = httpData.hospital_id;
		viewData.hospital_name = httpData.hospital_name;
		viewData.detail = httpData.detail;
		viewData.reason = httpData.reason;
		viewData.evaluation_date = httpData.evaluation_date;
		viewData.begin_date_treatment = httpData.begin_date_treatment;
		viewData.end_date_treatment = httpData.end_date_treatment;
		viewData.symptom = httpData.symptom;
		viewData.organs = httpData.organs;
		viewData.rehabilitation = httpData.rehabilitation;
		viewData.died = httpData.died;
		viewData.cause_death = httpData.cause_death;
		viewData.impairment = httpData.impairment;
		viewData.dateRange = httpData.dateRange;
		viewData.employee = httpData.employee;
		viewData.patient = httpData.patient;

		return viewData;
	}
}
