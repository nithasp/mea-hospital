import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";

import { IDropdownItem, IHospitalDropdownItem } from "./IDropdownItem";
import { IMedicalService } from "./IMedicalService";
import { ISuggestion } from "./ISuggestion";

export interface ISocialWorkDetail {
	accident_date: string | Date;
	accident_time: string;
	accident_type: IDropdownItem;
	admitted_date: string | Date;
	begin_date_treatment: string | Date;
	cause_death: string;
	detail: string;
	died: false;
	discharged_date: string | Date;
	employee: IEmployee;
	end_date_treatment: string | Date;
	evaluation_date: string | Date;
	hospital: IHospitalDropdownItem;
	id: number;
	impairment: false;
	infringe: false;
	location: string;
	medical_service: IMedicalService[];
	organs: string;
	patient: IPatient;
	reason: string;
	rehabilitation: false;
	social_number: string;
	social_infringe_number: string;
	station: string;
	suggestion: ISuggestion[];
	symptom: string;

	loss_limbs: {
		no: number;
		detail: string;
	}[];
}
