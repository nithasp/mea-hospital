import { FormGroup } from "@angular/forms";
import { concatLocalDateTime, formatDate, formatTime, parseDate } from "@shared/functions";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { IIpdNurseProgressNoteForm } from "../forms/ipd-nurse-progress-note.form";

export class IpdNurseProgressNotePayload {
	id: number | undefined;
	focus: string | null;
	assessment: string | null;
	intervention: string | null;
	evaluation: string | null;
	patient_uuid: string;
	nurse_uuid: string;
	hospital_uuid: string;
	admission_number: string | null;
	progress_note_time: string | null;
	progress_note_date: string;

	static mapFromFormModel(formData: FormGroup<IIpdNurseProgressNoteForm>["value"]): IpdNurseProgressNotePayload {
		const payload: IpdNurseProgressNotePayload = new IpdNurseProgressNotePayload();
    const formattedDate=parseDate(formData.progressNoteDate!, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
    const formattedDateTime=formattedDate && formData.progressNoteTime
    ? concatLocalDateTime(formattedDate,formData.progressNoteTime):"";

		payload.id = formData.id ?? undefined;
		payload.focus = formData.focus ?? null;
		payload.assessment = formData.assessment ?? null;
		payload.intervention = formData.intervention ?? null;
		payload.evaluation = formData.evaluation ?? null;
		payload.patient_uuid = formData.patientUuid!;
		payload.nurse_uuid = formData.nurseUuid!;
		payload.hospital_uuid = formData.hospitalUuid!;
		payload.admission_number = formData.admissionNumber ?? null;
		payload.progress_note_time = formatDate(formattedDateTime,TIME_PAYLOAD_FORMAT);
		payload.progress_note_date = formattedDate;

		return payload;
	}
}
