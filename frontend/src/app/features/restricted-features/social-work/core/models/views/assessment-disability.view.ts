import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { IAssessmentDisability } from "../../interfaces/http/IAssessmentDisability";

export class AssessmentDisabilityViewModel extends ConcurrencyRequest {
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

	static mapFromHttpModel(httpData: IAssessmentDisability): AssessmentDisabilityViewModel {
		const viewData = new AssessmentDisabilityViewModel();
		viewData.assessment_number = httpData.assessment_number;
		viewData.evaluation_date = httpData.evaluation_date;
		viewData.symptom = httpData.symptom;
		viewData.organs = httpData.organs;
		viewData.rehabilitation = httpData.rehabilitation;
		viewData.died = httpData.died;
		viewData.cause_death = httpData.cause_death;
		viewData.impairment = httpData.impairment;
		viewData.impairment_text = httpData.impairment_text;
		viewData.dateRange = httpData.dateRange;
		viewData.begin_date_treatment = httpData.begin_date_treatment;
		viewData.end_date_treatment = httpData.end_date_treatment;

		return viewData;
	}
}
