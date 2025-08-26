import {  concatLocalDateTime, formatDate,  formatTime, parseDate } from "@shared/functions";
import { ConsultSameVisitFormModel, ConsultTransferFromModel } from "../forms/consult-same-visit.form";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class ConsultSameVisitPayload {
	consult_physical_therapist: string | boolean;
	consult_transfer_admit_type: number;
	consult_transfer_admit_type_name: string;
	consultation_type: number;
	date: string;
	department_name: string;
	department_uuid: string;
	institution_uuid: string | null;
	institution_name: string | null;
	doctor_name: string;
	primary_doctor_note: string | null;
	doctor_note: string | null;
	doctor_organization_id: string;
	doctor_uuid: string;
  primary_doctor_uuid: string | null;
  secondary_doctor_uuid: string | null;
	nurse_station_name: string;
	nurse_station_uuid: string;
	physical_therapist_reason: number;
	priority_type: number;
	priority_type_name: string;
	time: string | null;
	id: number;

	static mapFromFormModel(formData: ConsultSameVisitFormModel): ConsultSameVisitPayload {
		const payload = new ConsultSameVisitPayload();
    const formattedDate=parseDate(formData.date,DAYJS_DATE_FORMAT , DATE_PAYLOAD_FORMAT);
    const startDateTime=formattedDate && formData.time? concatLocalDateTime(formattedDate,formData.time):"";
		payload.id = formData.id;
		payload.consult_transfer_admit_type = formData.consult_transfer_admit_type;
		payload.institution_uuid = formData.institution_uuid;
		payload.institution_name = formData.institution_name;
		payload.department_uuid = formData.department_uuid;
		payload.consult_transfer_admit_type_name = formData.consult_transfer_admit_type_name;
		payload.consultation_type = formData.consultation_type;
		payload.department_name = formData.department_name;
		payload.nurse_station_uuid = formData.nurse_station_uuid;
		payload.nurse_station_name = formData.nurse_station_name;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.doctor_name = formData.doctor_name;
		payload.doctor_organization_id = formData.doctor_organization_id;
		payload.primary_doctor_uuid = formData.primary_doctor_uuid;
		payload.secondary_doctor_uuid = formData.secondary_doctor_uuid;
		payload.date = formData.date;
		payload.time = formatDate(startDateTime, TIME_PAYLOAD_FORMAT);
		payload.priority_type = formData.priority_type;
		payload.primary_doctor_note = formData.primary_doctor_note;
		payload.doctor_note = formData.doctor_note;
		payload.physical_therapist_reason = formData.physical_therapist_reason;
		payload.consult_physical_therapist = formData.consult_physical_therapist === true ? "Y" : "N";

		return payload;
	}
}

export class ConsultTransferPayload {
	consult_transfer_list: ConsultSameVisitPayload[];

	static mapFromFormModel(formData: ConsultTransferFromModel): ConsultTransferPayload {
		const payload = new ConsultTransferPayload();
		payload.consult_transfer_list = formData.consult_transfer_list.map(item =>
			ConsultSameVisitPayload.mapFromFormModel(item)
		);
		return payload;
	}
}
