import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { ICapabilityRegister, LostLimbsType } from "../../interfaces/http/ICapabilityRegister";

export class CapabilityViewModel extends ConcurrencyRequest {
	id: number;

	assessment_number: string;
	user_created_date: string;

	evaluation_date: string;
	begin_date_treatment: string;
	end_date_treatment: string;
	symptom: string;
	organs: string;
	rehabilitation: boolean; // true = เลือกส่งฟื้นฟู, false = ไม่เลือกส่งฟื้นฟู
	died: boolean; // true = เลือกเสียชีวิต, false = ไม่เลือกเสียชีวิต
	cause_death: string;
	impairment: boolean; // true = เลือกมีการสูญเสียสมรรถภาพ, false = เลือกไม่มีการสูญเสียสมรรถภาพ
	impairment_text: string;
	loss_limbs: LostLimbsType[];

	static mapFromHttpModel(httpData: ICapabilityRegister): CapabilityViewModel {
		const viewData = new CapabilityViewModel();

		viewData.id = httpData.id;

		viewData.assessment_number = httpData.assessment_number;
		viewData.user_created_date = httpData.user_created_date;

		viewData.evaluation_date = httpData.evaluation_date;
		viewData.begin_date_treatment = httpData.begin_date_treatment;
		viewData.end_date_treatment = httpData.end_date_treatment;
		viewData.symptom = httpData.symptom;
		viewData.organs = httpData.organs;
		viewData.rehabilitation = httpData.rehabilitation;
		viewData.died = httpData.died;
		viewData.cause_death = httpData.cause_death;
		viewData.impairment = httpData.impairment;
		viewData.impairment_text = httpData.impairment_text;
		viewData.loss_limbs = httpData.loss_limbs;

		return viewData;
	}
}
