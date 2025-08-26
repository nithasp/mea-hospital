import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";

import { IDateRange } from "@shared/models/interfaces/base/IBase";

export interface ISocialWorkRegister {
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
	assessment_number: string;
}
