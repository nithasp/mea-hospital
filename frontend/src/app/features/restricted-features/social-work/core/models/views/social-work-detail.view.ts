import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";

import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IDropdownItem, IHospitalDropdownItem } from "../../interfaces/http/IDropdownItem";
import { IMedicalService } from "../../interfaces/http/IMedicalService";
import { ISocialWorkDetail } from "../../interfaces/http/ISocialWorkDetail";
import { ISuggestion } from "../../interfaces/http/ISuggestion";

export class SocialWorkDetailViewModel extends ConcurrencyRequest {
	accident_date: string | Date;
	accident_time: string;
	accident_type: IDropdownItem;
	admitted_date: string | Date;
	begin_date_treatment: string | Date;
	cause_death: string;
	detail: string;
	died: boolean;
	discharged_date: string | Date;
	employee: IEmployee;
	end_date_treatment: string | Date;
	evaluation_date: string | Date;
	hospital: IHospitalDropdownItem;
	id: number;
	impairment: boolean;
	infringe: boolean;
	location: string;
	medical_service: IMedicalService[];
	organs: string;
	patient: IPatient;
	reason: string;
	rehabilitation: boolean;
	social_number: string;
	social_infringe_number: string;
	station: string;
	suggestion: ISuggestion[];
	symptom: string;

	loss_limbs: {
		no: number;
		detail: string;
	}[];

	static mapFromHttpModel(httpData: ISocialWorkDetail): SocialWorkDetailViewModel {
		const viewData = new SocialWorkDetailViewModel();

		viewData.accident_date = httpData.accident_date;
		viewData.accident_time = httpData.accident_time;
		viewData.accident_type = httpData.accident_type;
		viewData.admitted_date = httpData.admitted_date;
		viewData.begin_date_treatment = httpData.begin_date_treatment;
		viewData.cause_death = httpData.cause_death;
		viewData.detail = httpData.detail;
		viewData.died = httpData.died;
		viewData.discharged_date = httpData.discharged_date;
		viewData.employee = httpData.employee;
		viewData.end_date_treatment = httpData.end_date_treatment;
		viewData.evaluation_date = httpData.evaluation_date;
		viewData.hospital = httpData.hospital;
		viewData.id = httpData.id;
		viewData.impairment = httpData.impairment;
		viewData.infringe = httpData.infringe;
		viewData.location = httpData.location;
		viewData.medical_service = httpData.medical_service;
		viewData.organs = httpData.organs;
		viewData.patient = httpData.patient;
		viewData.reason = httpData.reason;
		viewData.rehabilitation = httpData.rehabilitation;
		viewData.social_number = httpData.social_number;
		viewData.social_infringe_number = httpData.social_infringe_number;

		viewData.station = httpData.station;
		viewData.suggestion = httpData.suggestion;
		viewData.symptom = httpData.symptom;

		viewData.loss_limbs = httpData.loss_limbs;

		return viewData;
	}
}
