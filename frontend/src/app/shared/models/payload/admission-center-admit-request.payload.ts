import { formatDate, formatLocalDateAndTimeToUTC, formatTime } from "@shared/functions";
import { AdmissionCenterAdmitRequestFormValueType } from "../forms/admission-center-admit-request.form";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";

export interface IAdmissionCenterAdmitRequestPayload {
	patient_id: string;
	patient_uuid: string;
	citizen_id: string;
	employee_id: string;
	patient_name: string;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	note: string;
	room_type: number[];
	ward_info: number[];
	severity_status: number;
	is_active: number;
	start_date: string;
	start_time: string;
}

export class AdmissionCenterAdmitRequestPayload implements IAdmissionCenterAdmitRequestPayload {
	patient_id: string;
	patient_uuid: string;
	citizen_id: string;
	employee_id: string;
	patient_name: string;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	note: string;
	room_type: number[];
	ward_info: number[];
	severity_status: number;
	is_active: number;
	start_date: string;
	start_time: string;

	static mapFromFormModel(formData: AdmissionCenterAdmitRequestFormValueType): IAdmissionCenterAdmitRequestPayload {
		const payload: IAdmissionCenterAdmitRequestPayload = new AdmissionCenterAdmitRequestPayload();

		payload.patient_id = formData.patientId!;
		payload.patient_uuid = formData.patientUuid!;
		payload.citizen_id = formData.citizenId!;
		payload.employee_id = formData.employeeId!;
		payload.patient_name = formData.patientName!;
		payload.hospital_uuid = formData.hospitalUuid!;
		payload.hospital_name = formData.hospitalName!;
		payload.department_uuid = formData.departmentUuid!;
		payload.department_name = formData.departmentName!;
		payload.doctor_uuid = formData.doctorUuid!;
		payload.doctor_name = formData.doctorName!;
		payload.station_uuid = formData.nurseUuid!;
		payload.station_name = formData.nurseName!;
		payload.note = formData.note ?? "";
		payload.room_type = formData.roomTypeIds!;
		payload.ward_info = formData.wardIds!;
		payload.severity_status = formData.priorityType!;
		payload.is_active = 1;
    [payload.start_date,payload.start_time]=formatLocalDateAndTimeToUTC(formData.admitDate!,formData.admitTime!);

		return payload;
	}
}
