import { concatDateTime, formatLocalDate, formatLocalDateTime, parseDate } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IConsultSameVisit, IDoctorNote } from "../interfaces/http/IConsultSameVisit";
import { IEnumData } from "../interfaces/http/IEnumData";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { IPatientPersonDetails } from "../interfaces/http/IAdmitRequest";

export class ConsultSameVisitViewModel extends ConcurrencyRequestV2 {
	consult_transfer_admit_type: number;
	consult_transfer_admit_type_name: string;
	consultation_type: number;
	consultation_type_name: string;
	consult_transfer_admit_type_obj: IEnumData;
	consultation_type_obj: IEnumData;
	priority_type_obj: IEnumData;
	institution_uuid: string | null;
	institution_name: string | null;
	department_uuid: string;
	department_name: string;
	nurse_station_uuid: string;
	nurse_station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	doctor_name_obj?: IDoctorNote;
	doctor_organization_id: string;
  primary_doctor_uuid: string | null;
  secondary_doctor_uuid: string | null;
	date: string;
	time: string;

	station_contact_number: string;
	appointment_source: number;
	lead_source: number;
	lead_source_name: string;
	appointment_source_name: string;

	priority_type: number;
	priority_type_name: string;
	primary_doctor_note: string;
	primary_doctor_note_obj: IDoctorNote;
	doctor_note: string;
	consult_physical_therapist: string | boolean;
	physical_therapist_reason: number;
	physical_therapist_reason_name: string;
	previous_staff_details: IPatientPersonDetails;
	previous_doctor_name: string;


	static mapFromHttpModel(httpData: IConsultSameVisit): ConsultSameVisitViewModel {
		const viewData = new ConsultSameVisitViewModel();
    const formattedDate=parseDate(httpData.date,DAYJS_DATE_FORMAT,DATE_PAYLOAD_FORMAT)
    const formattedDateTime=formattedDate && httpData.time ? concatDateTime(formattedDate,httpData.time):"";
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.consult_transfer_admit_type = httpData.consult_transfer_admit_type_obj.id;
		viewData.consult_transfer_admit_type_name =
			httpData.consult_transfer_admit_type_obj.name ?? httpData.consult_transfer_admit_type_name;
		viewData.consultation_type = httpData.consultation_type_obj.id;
		viewData.consultation_type_name = httpData.consultation_type_obj.name ?? httpData.consultation_type_name;
		viewData.institution_uuid = httpData?.institution_uuid;
		viewData.institution_name = httpData?.institution_name;
		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.nurse_station_uuid = httpData.nurse_station_uuid;
		viewData.nurse_station_name = httpData.nurse_station_name;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.doctor_organization_id = httpData.doctor_organization_id;
    viewData.primary_doctor_uuid = httpData.primary_doctor_uuid;
    viewData.secondary_doctor_uuid = httpData.secondary_doctor_uuid;
		viewData.date = httpData.date;
		viewData.time = formatLocalDate(formattedDateTime,TIME_PAYLOAD_FORMAT);
		viewData.primary_doctor_note_obj = httpData.primary_doctor_note;
		viewData.doctor_name_obj = httpData.doctor_note;
		viewData.station_contact_number = httpData.station_contact_number;
		viewData.appointment_source = httpData.appointment_source;
		viewData.appointment_source_name = httpData.appointment_source_name;
		viewData.lead_source = httpData.lead_source;
		viewData.lead_source_name = httpData.lead_source_name;

		viewData.priority_type = httpData.priority_type_obj?.id ?? {};
		viewData.priority_type_name = httpData.priority_type_obj?.name ?? httpData.priority_type_name;
		viewData.primary_doctor_note = httpData.primary_doctor_note.doctor_note;
		viewData.doctor_note = httpData.doctor_note?.doctor_note ?? {};
		viewData.consult_physical_therapist = httpData.consult_physical_therapist === "Y" ? true : false;
		viewData.physical_therapist_reason = httpData.physical_therapist_reason_obj?.id ?? "";
		viewData.physical_therapist_reason_name = httpData.physical_therapist_reason_obj?.name ?? "";
        viewData.previous_staff_details=httpData?.previous_staff_details?.person_detail_id_ulid;
		viewData.previous_doctor_name=httpData?.previous_staff_details?.person_detail_id_ulid.person_full_name;
		return viewData;
	}
}
