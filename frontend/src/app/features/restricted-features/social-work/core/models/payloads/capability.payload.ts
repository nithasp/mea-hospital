import { formatLocalDate } from "@shared/functions/date.functions";

import { LostLimbsType } from "../../interfaces/http/ICapabilityRegister";
import { CapabilityFormModel } from "../forms/capability.form";

export class CapabilityPayload {
	social_id: number;

	id: number;

	assessment_number: string;
	evaluation_date: string;
	user_created_date: string;
	begin_date_treatment: string;
	end_date_treatment: string;
	symptom: string;
	organs: string;
	rehabilitation: boolean;
	died: boolean;
	cause_death: string;
	impairment: boolean;
	impairment_text: string;
	loss_limbs: LostLimbsType[];

	static mapFromFormModel(formData: CapabilityFormModel): CapabilityPayload {
		const payload = new CapabilityPayload();
		payload.id = formData.id;
		payload.assessment_number = formData.assessment_number;
		payload.evaluation_date = formData.evaluation_date ? formatLocalDate(formData.evaluation_date as string) : "";
		payload.user_created_date = formData.user_created_date ? formatLocalDate(formData.user_created_date as string) : "";

		payload.begin_date_treatment = formData.begin_date_treatment
			? formatLocalDate(formData.begin_date_treatment as string)
			: "";
		payload.end_date_treatment = formData.end_date_treatment
			? formatLocalDate(formData.end_date_treatment as string)
			: "";
		payload.symptom = formData.symptom;
		payload.organs = formData.organs;
		payload.rehabilitation = formData.rehabilitation;
		payload.died = formData.died;
		payload.cause_death = formData.cause_death;
		payload.impairment = formData.impairment;
		payload.impairment_text = formData.impairment_text;

		return payload;
	}

	mapLossLimbs(organsList: LostLimbsType[]) {
		this.loss_limbs = organsList;
	}

	mapSocialId(socialId: number) {
		this.social_id = socialId;
	}
}
