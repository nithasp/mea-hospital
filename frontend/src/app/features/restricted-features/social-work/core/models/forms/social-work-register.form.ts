import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";

import { FormControl } from "@angular/forms";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { ISocialWorkRegister } from "../../interfaces/http/ISocialWorkRegister";

interface ISocialWorkRegisterForm {
	// NOTE: update more
	social_number: FormControl<string | null> | string | null;
	social_infringe_number: FormControl<string | null> | string | null;
	accident_date: FormControl<string | null> | string | null;
	accident_time: FormControl<string | null> | string | null;
	location: FormControl<string | null> | string | null;
	station: FormControl<string | null> | string | null;
	accident_type: FormControl<number | null> | number | null;
	infringe: FormControl<boolean | null> | boolean | null;
	amount_date: FormControl<string | null> | string | null;
	hospital_id: FormControl<number | null> | number | null;
	hospital_name: FormControl<string | null> | string | null;
	detail: FormControl<string | null> | string | null;
	reason: FormControl<string | null> | string | null;
	evaluation_date: FormControl<string | null> | string | null;
	begin_date_treatment: FormControl<string | null> | string | null;
	end_date_treatment: FormControl<string | null> | string | null;
	symptom: FormControl<string | null> | string | null;
	organs: FormControl<string | null> | string | null;
	rehabilitation: FormControl<boolean | null> | boolean | null;
	died: FormControl<boolean | null> | boolean | null;
	cause_death: FormControl<string | null> | string | null;
	impairment: FormControl<boolean | null> | boolean | null;
	dateRange: FormControl<IDateRange | null> | IDateRange | null;

	admitted_date: FormControl<string | null> | string;
	discharged_date: FormControl<string | null> | string | null;
	assessment_number: FormControl<string | null> | string | null;
}

export class SocialWorkRegisterForm implements ISocialWorkRegisterForm {
	// NOTE: update more
	social_number = new FormControl<string | null>(null);
	social_infringe_number = new FormControl<string | null>(null);
	accident_date = new FormControl<string | null>(null);
	accident_time = new FormControl<string | null>(null);
	location = new FormControl<string | null>(null);
	station = new FormControl<string | null>(null);
	accident_type = new FormControl<number | null>(null);
	accident_type_name = new FormControl<string | null>(null);
	infringe = new FormControl<boolean>(false);
	amount_date = new FormControl<string | null>(null);
	hospital_id = new FormControl<number | null>(null);
	hospital_name = new FormControl<string | null>(null);
	detail = new FormControl<string | null>(null);
	reason = new FormControl<string | null>(null);
	evaluation_date = new FormControl<string | null>(null);
	begin_date_treatment = new FormControl<string | null>(null);
	end_date_treatment = new FormControl<string | null>(null);
	symptom = new FormControl<string | null>(null);
	organs = new FormControl<string | null>(null);
	rehabilitation = new FormControl<boolean | null>(false);
	died = new FormControl<boolean>(false);
	cause_death = new FormControl<string | null>(null);
	impairment = new FormControl<boolean>(false);
	dateRange = new FormControl<IDateRange | null>(null);
	admitted_date = new FormControl<string | null>(null);
	discharged_date = new FormControl<string | null>(null);
	assessment_number = new FormControl<string | null>(null);
}

export class SocialWorkRegisterFormModel implements ISocialWorkRegisterForm {
	social_number: string;
	social_infringe_number: string;
	accident_date: string;
	accident_time: string;
	location: string;
	station: string;
	accident_type: number;
	accident_type_name: string;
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
	assessment_number: string;

	static mapFromViewModel(viewData: ISocialWorkRegister): SocialWorkRegisterFormModel {
		const formData = new SocialWorkRegisterFormModel();
		formData.social_number = viewData.social_number;
		formData.social_infringe_number = viewData.social_infringe_number;
		formData.accident_date = viewData.accident_date;
		formData.accident_time = viewData.accident_time;
		formData.location = viewData.location;
		formData.station = viewData.station;
		formData.accident_type = viewData.accident_type;
		formData.infringe = viewData.infringe;
		formData.admitted_date = viewData.admitted_date;
		formData.discharged_date = viewData.discharged_date;
		formData.amount_date = viewData.amount_date;
		formData.hospital_id = viewData.hospital_id;
		formData.hospital_name = viewData.hospital_name;
		formData.detail = viewData.detail;
		formData.reason = viewData.reason;
		formData.evaluation_date = viewData.evaluation_date;
		formData.begin_date_treatment = viewData.begin_date_treatment;
		formData.end_date_treatment = viewData.end_date_treatment;
		formData.symptom = viewData.symptom;
		formData.organs = viewData.organs;
		formData.rehabilitation = viewData.rehabilitation;
		formData.died = viewData.died;
		formData.cause_death = viewData.cause_death;
		formData.impairment = viewData.impairment;
		formData.dateRange = viewData.dateRange;
		formData.assessment_number = viewData.assessment_number;
		return formData;
	}
}
