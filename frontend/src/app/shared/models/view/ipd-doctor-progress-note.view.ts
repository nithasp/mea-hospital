import { concatDateTime, formatLocalDate, formatLocalDateTime, parseDate } from "@shared/functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IIpdDoctorProgressNote } from "../interfaces/http/IIpdDoctorProgressNote";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class IIpdDoctorProgressNoteView extends ConcurrencyRequestV2 {
	subjective: string | null;
	objective: string | null;
	assessment: string | null;
	plan: string | null;
	patientId: string | null;
	patientUuid: string | null;
	doctorId: string | null;
	doctorUuid: string | null;
	hospitalUuid: string | null;
	admissionNumber: string | null;
	progressNoteTime: string | null;
	progressNoteDate: string | null;
}

export class IpdDoctorProgressNoteViewModel implements IIpdDoctorProgressNoteView {
	id: number;
	is_active: number;
	reason?: string[] | undefined;
	status?: string | undefined;
	created_at?: string | undefined;
	created_by?: string | undefined;
	created_by_name?: string | undefined;
	updated_at?: string | undefined;
	updated_by?: string | undefined;
	updated_by_name?: string | undefined;
	deleted_at?: string | undefined;
	deleted_by?: string | undefined;
	deleted_by_name?: string | undefined;

	subjective: string | null;
	objective: string | null;
	assessment: string | null;
	plan: string | null;
	patientId: string | null;
	patientUuid: string | null;
	doctorId: string | null;
	doctorUuid: string | null;
	hospitalUuid: string | null;
	admissionNumber: string | null;
	progressNoteTime: string | null;
	progressNoteDate: string | null;

	static mapFromHttpModel(httpData: IIpdDoctorProgressNote): IIpdDoctorProgressNoteView {
		const viewData: IIpdDoctorProgressNoteView = new IIpdDoctorProgressNoteView();
    const formattedDate=parseDate(httpData.progress_note_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
    const formattedDateTime=formattedDate && httpData.progress_note_date
    ? concatDateTime(formattedDate,httpData.progress_note_time):"";

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.id = httpData.id;
		viewData.subjective = httpData.subjective;
		viewData.objective = httpData.objective;
		viewData.assessment = httpData.assessment;
		viewData.plan = httpData.plan;
		viewData.patientId = httpData.patient_id;
		viewData.patientUuid = httpData.patient_uuid;
		viewData.doctorId = httpData.doctor_id;
		viewData.doctorUuid = httpData.doctor_uuid;
		viewData.hospitalUuid = httpData.hospital_uuid;
		viewData.admissionNumber = httpData.admission_number;
    viewData.progressNoteTime = formatLocalDate(formattedDateTime,TIME_PAYLOAD_FORMAT);
		viewData.progressNoteDate = httpData.progress_note_date;

		return viewData;
	}
}
