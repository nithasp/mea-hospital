import { FormGroup } from "@angular/forms";
import { IIpdNurseProgressNoteTemplateForm } from "../forms/ipd-nurse-progress-note-template.form";

export class IpdNurseProgressNoteTemplatePayload {
	id: number | undefined;
	focus: string | null;
	assessment: string | null;
	intervention: string | null;
	evaluation: string | null;
	nurse_uuid: string;
	hospital_uuid: string;
	template_title: string | null;

	static mapFromFormModel(
		formData: FormGroup<IIpdNurseProgressNoteTemplateForm>["value"]
	): IpdNurseProgressNoteTemplatePayload {
		const payload: IpdNurseProgressNoteTemplatePayload = new IpdNurseProgressNoteTemplatePayload();

		payload.id = formData.id ?? undefined;
		payload.focus = formData.focus ?? null;
		payload.assessment = formData.assessment ?? null;
		payload.intervention = formData.intervention ?? null;
		payload.evaluation = formData.evaluation ?? null;
		payload.nurse_uuid = formData.nurseUuid!;
		payload.hospital_uuid = formData.hospitalUuid!;
		payload.template_title = formData.templateTitle!;

		return payload;
	}
}
