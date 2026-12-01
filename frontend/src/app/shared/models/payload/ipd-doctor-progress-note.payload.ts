import { FormGroup } from "@angular/forms";
import { IIpdDoctorProgressNoteForm } from "../forms/ipd-doctor-progress-note.form";
import { concatLocalDateTime, formatDate, formatTime, getCurrentLocalTime, parseDate } from "@shared/functions";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class IpdDoctorProgressNotePayload {
	id: number | undefined;
	subjective: string | null;
	objective: string | null;
	assessment: string | null;
	plan: string | null;
	patient_id: string;
	patient_uuid: string;
	doctor_id: string;
	doctor_uuid: string;
	hospital_uuid: string;
	admission_number: string | null;
	progress_note_time: string | null;
	progress_note_date: string;

	static mapFromFormModel(formData: FormGroup<IIpdDoctorProgressNoteForm>["value"]): IpdDoctorProgressNotePayload {
		const payload: IpdDoctorProgressNotePayload = new IpdDoctorProgressNotePayload();
    const formattedDate=parseDate(formData.progressNoteDate!, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
    const formattedDateTime=formattedDate && formData.progressNoteTime
    ? concatLocalDateTime(formattedDate,formData.progressNoteTime):"";

		payload.id = formData.id ?? undefined;
		payload.subjective = formData.subjective ?? null;
		payload.objective = formData.objective ?? null;
		payload.assessment = formData.assessment ?? null;
		payload.plan = formData.plan ?? null;
		payload.patient_uuid = formData.patientUuid!;
		payload.doctor_uuid = formData.doctorUuid!;
		payload.hospital_uuid = formData.hospitalUuid!;
		payload.admission_number = formData.admissionNumber ?? null;
		payload.progress_note_time = formatDate(formattedDateTime,TIME_PAYLOAD_FORMAT);
		payload.progress_note_date = formattedDate;

		return payload;
	}
}
