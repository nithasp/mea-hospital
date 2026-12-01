import { FormGroup } from "@angular/forms";
import { IOpdDoctorAdmitRequestForm } from "../forms/opd-doctor-admit-request.form";
import { deepClone, formatDate, formatLocalDateTime, formatTime } from "@shared/functions";
import { DATETIME_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export interface IOpdDoctorAdmitRequestPayload {
	patient_uuid: string;
	patient_id: string;
	patient_name: string;
	department_id: string;
	station_id: string;
	doctor_id: string;
	department_name: string;
	station_name: string;
	doctor_name: string;
	room_type: number[];
	visit_id: number;
	visit_uuid: string;
	requested_date: string;
	requested_time: string;
	urgent_level: number;
	requester_note: string;
	admit_diagnosis: Diagnosis[];
	wards: number[];
	pre_order_request?:any;
}

interface Diagnosis {
	medical_code_parent_id: number;
	medical_code_children_id: number[];
}

export class OpdDoctorAdmitRequestPayload implements IOpdDoctorAdmitRequestPayload {
	patient_uuid: string;
	patient_id: string;
	patient_name: string;
	department_id: string;
	station_id: string;
	doctor_id: string;
	department_name: string;
	station_name: string;
	doctor_name: string;
	room_type: number[];
	visit_id: number;
	visit_uuid: string;
	requested_date: string;
	requested_time: string;
	urgent_level: number;
	requester_note: string;
	admit_diagnosis: Diagnosis[];
	wards: number[];
  hospital_uuid: string;
  hospital_name: string;
  employee_id: string;
  pre_order_request?:any;

	static mapFromFormModel(
		visitId: number,
		visitUuid: string,
		patientUuid: string,
		patientId: string,
		patientName: string,
		hospitalUuid: string,
		hospitalName: string,
		employee_id: string,
		formData: Readonly<FormGroup<IOpdDoctorAdmitRequestForm>["value"]>,
		pre_order_request?:any,
	) {
		const payload: OpdDoctorAdmitRequestPayload = new OpdDoctorAdmitRequestPayload();

		payload.patient_uuid = patientUuid;
		payload.patient_id = patientId;
		payload.patient_name = patientName;
		payload.department_id = formData.departmentUuid!;
		payload.station_id = formData.nurseStationUuid!;
		payload.doctor_id = formData.doctorUuid!;
		payload.department_name = formData.departmentName!;
		payload.station_name = formData.nurseStationName!;
		payload.doctor_name = formData.doctorName!;
		payload.room_type = formData.roomType!;
		payload.visit_id = visitId;
		payload.visit_uuid = visitUuid;
		payload.requested_date = formatLocalDateTime(formData.admitDate!, DATETIME_PAYLOAD_FORMAT);
    payload.requested_time=formatDate(formData.admitDate!,TIME_PAYLOAD_FORMAT)
		payload.urgent_level = formData.priorityType!;
		payload.requester_note = formData.admissionNote ?? "";
		payload.admit_diagnosis = [
			{
				medical_code_parent_id: formData.principalDiagnosisParent!,
				medical_code_children_id: formData.principalDiagnosisChild!
			}
		];
		payload.wards = formData.wards ?? [];
    payload.hospital_uuid = hospitalUuid;
    payload.hospital_name = hospitalName;
    payload.employee_id = employee_id ?? "";

    let preOrderData: any = {};

    if(pre_order_request?.lab?.items) preOrderData["lab_items"] = pre_order_request.lab?.items;
    if(pre_order_request?.supply?.items) preOrderData["supply_items"] = pre_order_request.supply?.items;
    if(pre_order_request?.service?.items) preOrderData["service_items"] = pre_order_request.service?.items;
    if(pre_order_request?.medication?.items) preOrderData["medication"] = pre_order_request.medication?.items;
    if(pre_order_request?.radiology?.items) preOrderData["radiology_items"] = pre_order_request.radiology?.items;
    if(pre_order_request?.nutrition?.items) preOrderData["nutrition"] = pre_order_request.nutrition?.items;
    if(pre_order_request?.custom?.items) preOrderData["custom_request"] = pre_order_request.custom;

    if(Object.keys(preOrderData).length > 0) {
      payload.pre_order_request = preOrderData;
    }

	  return payload;
	}
}
