import { FormControl } from "@angular/forms";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { AssessmentDisabilityViewModel } from "../views/assessment-disability.view";

interface IAssessmentDisabilityForm {
	assessment_number: FormControl<string | null> | string | null;
	evaluation_date: FormControl<string | null> | string | null;
	symptom: FormControl<string | null> | string | null;
	organs: FormControl<string | null> | string | null;
	rehabilitation: FormControl<boolean | null> | boolean | null;
	died: FormControl<boolean | null> | boolean | null;
	cause_death: FormControl<string | null> | string | null;
	impairment: FormControl<boolean | null> | boolean | null;
	impairment_text: FormControl<string | null> | string | null;
	dateRange: FormControl<IDateRange | null> | IDateRange | null;
	begin_date_treatment: FormControl<string | null> | string | null;
	end_date_treatment: FormControl<string | null> | string | null;
}

export class AssessmentDisabilityForm implements IAssessmentDisabilityForm {
	assessment_number = new FormControl<string | null>(null);
	evaluation_date = new FormControl<string | null>(null);
	symptom = new FormControl<string | null>(null);
	organs = new FormControl<string | null>(null);
	rehabilitation = new FormControl<boolean | null>(null);
	died = new FormControl<boolean | null>(null);
	cause_death = new FormControl<string | null>(null);
	impairment = new FormControl<boolean | null>(null);
	impairment_text = new FormControl<string | null>(null);

	dateRange = new FormControl<IDateRange | null>(null);

	begin_date_treatment = new FormControl<string | null>(null);
	end_date_treatment = new FormControl<string | null>(null);
}

export class AssessmentDisabilityFormModel implements IAssessmentDisabilityForm {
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

	static mapFromViewModel(viewData: AssessmentDisabilityViewModel): AssessmentDisabilityFormModel {
		const formData = new AssessmentDisabilityFormModel();
		formData.assessment_number = viewData.assessment_number;
		formData.evaluation_date = viewData.evaluation_date;
		formData.symptom = viewData.symptom;
		formData.organs = viewData.organs;
		formData.rehabilitation = viewData.rehabilitation;
		formData.died = viewData.died;
		formData.cause_death = viewData.cause_death;
		formData.impairment = viewData.impairment;
		formData.impairment_text = viewData.impairment_text;
		formData.dateRange = viewData.dateRange;
		formData.begin_date_treatment = viewData.begin_date_treatment;
		formData.end_date_treatment = viewData.end_date_treatment;
		return formData;
	}
}
