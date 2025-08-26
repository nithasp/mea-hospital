import { concatDateTime, formatLocalDate, formatLocalDateTime, parseDate } from "@shared/functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IIpdNurseProgressNote } from "../interfaces/http/IIpdNurseProgressNote";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class IIpdNurseProgressNoteView extends ConcurrencyRequestV2 {
	focus: string | null;
	assessment: string | null;
	intervention: string | null;
	evaluation: string | null;
	patientUuid: string | null;
	hospitalUuid: string | null;
	admissionNumber: string | null;
	progressNoteTime: string | null;
	progressNoteDate: string | null;
  nurseUuid: string | null;
}

export class IpdNurseProgressNoteViewModel implements IIpdNurseProgressNoteView {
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

	focus: string | null;
	assessment: string | null;
	intervention: string | null;
	evaluation: string | null;
	patientUuid: string | null;
	hospitalUuid: string | null;
	admissionNumber: string | null;
	progressNoteTime: string | null;
	progressNoteDate: string | null;
	nurseUuid: string | null;

	static mapFromHttpModel(httpData: IIpdNurseProgressNote): IIpdNurseProgressNoteView {
		const viewData: IIpdNurseProgressNoteView = new IpdNurseProgressNoteViewModel();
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
		viewData.focus = httpData.focus;
		viewData.assessment = httpData.assessment;
		viewData.intervention = httpData.intervention;
		viewData.evaluation = httpData.evaluation;
		viewData.patientUuid = httpData.patient_uuid;
		viewData.hospitalUuid = httpData.hospital_uuid;
		viewData.admissionNumber = httpData.admission_number;
		viewData.progressNoteTime = formatLocalDate(formattedDateTime,TIME_PAYLOAD_FORMAT);
		viewData.progressNoteDate = httpData.progress_note_date;
		viewData.nurseUuid = httpData.nurse_uuid;

		return viewData;
	}
}
