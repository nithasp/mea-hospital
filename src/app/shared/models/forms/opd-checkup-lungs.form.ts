import { FormControl } from "@angular/forms";
import { OpdCheckupLungsViewModel } from "../view/opd-checkup.view";

interface IOpdCheckupLungsForm {
  id: FormControl<number | null> | number | null;
	fvcl: FormControl<number | null> | number | null;
	fvc: FormControl<number | null> | number | null;
	fev1: FormControl<number | null> | number | null;
	summary_type_id: FormControl<number | null> | number | null;
	summary_abnormal_type_id: FormControl<number | null> | number | null;
	abnormal_type_id: FormControl<number | null> | number | null;
	consult_doctor: FormControl<boolean | null> | boolean | null;
	other_recommendation: FormControl<boolean | null> | boolean | null;
	other_recommendation_note: FormControl<string | null> | string | null;
}

export class OpdCheckupLungsForm implements IOpdCheckupLungsForm {
  id = new FormControl<number | null>(null);
	fvcl = new FormControl<number | null>(null);
	fvc = new FormControl<number | null>(null);
	fev1 = new FormControl<number | null>(null);
	summary_type_id = new FormControl<number | null>(null);
	summary_abnormal_type_id = new FormControl<number | null>(null);
	abnormal_type_id = new FormControl<number | null>(null);
	consult_doctor = new FormControl<boolean | null>(null);
	other_recommendation = new FormControl<boolean | null>(null);
	other_recommendation_note = new FormControl<string | null>(null);
}

export class OpdCheckupLungsFormModel {
  id: number;
	fvcl: number;
	fvc: number;
	fev1: number;
	summary_type_id: number;
	summary_abnormal_type_id: number;
	abnormal_type_id: number;
	consult_doctor: boolean;
	other_recommendation: boolean;
	other_recommendation_note: string;

	static mapFromViewModel(viewData: OpdCheckupLungsViewModel): OpdCheckupLungsFormModel {
		const formData = new OpdCheckupLungsFormModel();

    formData.id = viewData.id;
		formData.fvcl = viewData.fvcl;
		formData.fvc = viewData.fvc;
		formData.fev1 = viewData.fev1;
		formData.summary_type_id = viewData.summary_type.id;
		formData.summary_abnormal_type_id = viewData.summary_abnormal_type.id;
		formData.abnormal_type_id = viewData.abnormal_type.id;
		formData.consult_doctor = viewData.consult_doctor;
		formData.other_recommendation = viewData.other_recommendation;
		formData.other_recommendation_note = viewData.other_recommendation_note;

		return formData;
	}
}
