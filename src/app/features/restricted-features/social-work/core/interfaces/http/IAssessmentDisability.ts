import { IDateRange } from "@shared/models/interfaces/base/IBase";

export interface IAssessmentDisability {
	assessment_number: string;
	evaluation_date: string;
	begin_date_treatment: string;
	end_date_treatment: string;
	symptom: string;
	organs: string;
	rehabilitation: boolean;
	died: boolean;
	cause_death: string;
	impairment: boolean;
	impairment_text: string;

	dateRange: IDateRange;
}
