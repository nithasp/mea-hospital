import { FormControl, Validators } from "@angular/forms";

import { ICapabilityRegister } from "../../interfaces/http/ICapabilityRegister";

interface ICapabilityForm {
	id: FormControl<number | null> | number | null;

	assessment_number: FormControl<string | null> | string | null;
	user_created_date: FormControl<string | null> | string | null;

	evaluation_date: FormControl<string | null> | string | null;
	begin_date_treatment: FormControl<string | null> | string | null;
	end_date_treatment: FormControl<string | null> | string | null;
	symptom: FormControl<string | null> | string | null;
	organs: FormControl<string | null> | string | null;
	rehabilitation: FormControl<boolean | null> | boolean | null; // true = เลือกส่งฟื้นฟู, false = ไม่เลือกส่งฟื้นฟู
	died: FormControl<boolean | null> | boolean | null; // true = เลือกเสียชีวิต, false = ไม่เลือกเสียชีวิต
	cause_death: FormControl<string | null> | string | null;
	impairment: FormControl<boolean | null> | boolean | null; // true = เลือกมีการสูญเสียสมรรถภาพ, false = เลือกไม่มีการสูญเสียสมรรถภาพ
	impairment_text: FormControl<string | null> | string | null;
	// loss_limbs: LostLimbsType[];
	loss_limbs: FormControl<string[] | null> | string[] | null;
}

export class CapabilityForm implements ICapabilityForm {
	id = new FormControl<number | null>(null);
	assessment_number = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	user_created_date = new FormControl<string | null>(null);
	evaluation_date = new FormControl<string | null>(null);
	begin_date_treatment = new FormControl<string | null>(null);
	end_date_treatment = new FormControl<string | null>(null);
	symptom = new FormControl<string | null>(null);
	organs = new FormControl<string | null>(null);
	rehabilitation = new FormControl<boolean | null>(null);
	died = new FormControl<boolean | null>(null);
	cause_death = new FormControl<string | null>(null);
	impairment = new FormControl<boolean | null>(null);
	impairment_text = new FormControl<string | null>(null);
	// loss_limbs: LostLimbsType[];
	loss_limbs = new FormControl<string[] | null>([]);
}

export class CapabilityFormModel implements ICapabilityForm {
	id: number;
	assessment_number: string;
	user_created_date: string;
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
	// loss_limbs: LostLimbsType[];
	loss_limbs: string[];

	static mapFromViewModel(viewData: ICapabilityRegister): CapabilityFormModel {
		const formData = new CapabilityFormModel();
		formData.id = viewData.id;
		formData.assessment_number = viewData.assessment_number;
		formData.user_created_date = viewData.user_created_date;
		formData.evaluation_date = viewData.evaluation_date;
		formData.begin_date_treatment = viewData.begin_date_treatment;
		formData.end_date_treatment = viewData.end_date_treatment;
		formData.symptom = viewData.symptom;
		formData.organs = viewData.organs;
		formData.rehabilitation = viewData.rehabilitation;
		formData.died = viewData.died;
		formData.cause_death = viewData.cause_death;
		formData.impairment = viewData.impairment;
		formData.impairment_text = viewData.impairment_text;
		if (viewData.loss_limbs && viewData.loss_limbs.length > 0) {
			formData.loss_limbs = viewData.loss_limbs.sort((a, b) => b.no - a.no).map(item => item.detail);
		}

		return formData;
	}
}
