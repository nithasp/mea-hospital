import { FormGroup } from "@angular/forms";
import { IIpdDoctorProgressNoteTemplateForm } from "../forms/ipd-doctor-progress-note-template.form";

export class IpdDoctorProgressNoteTemplatePayload {
	id: number | undefined;
	subjective: string | null;
	objective: string | null;
	assessment: string | null;
	plan: string | null;
	doctor_uuid: string;
	hospital_uuid: string;
	template_title: string | null;

	static mapFromFormModel(
		formData: FormGroup<IIpdDoctorProgressNoteTemplateForm>["value"]
	): IpdDoctorProgressNoteTemplatePayload {
		const payload: IpdDoctorProgressNoteTemplatePayload = new IpdDoctorProgressNoteTemplatePayload();

		payload.id = formData.id ?? undefined;
		payload.subjective = formData.subjective ?? null;
		payload.objective = formData.objective ?? null;
		payload.assessment = formData.assessment ?? null;
		payload.plan = formData.plan ?? null;
		payload.doctor_uuid = formData.doctorUuid!;
		payload.hospital_uuid = formData.hospitalUuid!;
		payload.template_title = formData.templateTitle!;

		return payload;
	}
}
