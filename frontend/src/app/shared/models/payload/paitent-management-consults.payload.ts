import { concatLocalDateTime, formatDate, formatTime, parseDate } from "@shared/functions/date.functions";

import { PatientManagementConsultsFormModel } from "../forms/paitent-management-consults";
import { DATETIME_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class PatientManagementConsultsPayload {
	patient_admission_id: number;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	start_date: string;
	start_time: string;
	consultation_to: string;
	consultation_type: string;
	primary_consult_note: string;
	consult_physical_therapist: boolean;
	consult_physical_therapist_reason: string;
	other_consult_note: string;

	static mapFromFormModel(formData: PatientManagementConsultsFormModel): PatientManagementConsultsPayload {
		const payload = new PatientManagementConsultsPayload();
    const date = new Date(formData.start_date);
    const formattedDate = (date.toISOString())
    const formattedStartTime = concatLocalDateTime(formattedDate,formData.start_time)

		payload.patient_admission_id = formData.patient_admission_ids;
		payload.department_uuid = formData.department_uuid;
		payload.department_name = formData.department_name;

		payload.doctor_uuid = formData.doctor_uuid;
		payload.doctor_name = formData.doctor_name;
		payload.start_date = formatDate(formData.start_date, "DD-MM-YYYY");
		payload.start_time = formData.start_time ? formatDate(formattedStartTime,TIME_PAYLOAD_FORMAT) + ":00": "";
		payload.consultation_to = formData.consultation_to ?? "";
		payload.consultation_type = formData.consultation_type;
		payload.primary_consult_note = formData.primary_consult_note;
		payload.consult_physical_therapist = formData.consult_physical_therapist ?? false;
		payload.consult_physical_therapist_reason = formData.consult_physical_therapist_reason_id ?? "";

		if (formData.station_uuid && formData.station_name) {
			payload.station_uuid = formData.station_uuid ?? "";
			payload.station_name = formData.station_name ?? "";
		}
		if (formData.other_consult_note) {
			payload.other_consult_note = formData.other_consult_note;
		}
		return payload;
	}
}
