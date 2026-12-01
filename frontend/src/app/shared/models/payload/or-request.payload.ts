import { ORRequestFormModel } from "../forms/or-request.form";
import {
	ORAnesthetist,
	ORCoSurgeon,
	OROtherDiagnosis,
	ORPreAdmissionDiagnosis,
	ORPrincipalDiagnosis,
  ORSurgeryCategory,
  ORAnesType,
  ORProcedureCode
} from "../interfaces/http/IORRequest";
import { formatLocalDateAndTimeToUTC, formatLocalDateTime } from "@shared/functions/date.functions";

export class ORRequestPayload {
	id?: number;
	is_active: number;
	or_request_type: number;
	operation: string;
	surgery_category: number | ORSurgeryCategory;
	surgery_subcategory: number | ORSurgeryCategory;
	priority_status: number;
	or_request_status: string | null;
	or_apt_status: string;
	preferred_date: string;
	preferred_time: string | null;
	approx_duration: string;
	patient_name: string;
  patient_id: string;
	patient_uuid: string;
	hospital_uuid: string;
	hospital_name: string;
	room_ids: number[];
	department_name: string;
	department_uuid: string;
	building_uuid: string;
	building_name: string;
	nurse_station_name: string;
	nurse_station_id: string;
	surgeon_name: string;
	surgeon_uuid: string;
	surgeon_organization_id: string;
	co_surgeons: ORCoSurgeon[] | null;
	anes_type: ORAnesType[] | number[];
	anesthetists: ORAnesthetist[] | null;
	consent_form: string;
	principal_diagnosis: ORPrincipalDiagnosis | null;
	pre_admission_diagnosis: ORPreAdmissionDiagnosis | null;
	other_diagnosis: OROtherDiagnosis | null;
	pre_op_problem: string;
	pre_op_care_note: string;
	patient_type: string;
	appointment_type: number;
	appointment_department_name: string;
	appointment_hospital_name: string;
	appointment_hospital_uuid: string;
	appointment_department_uuid: string;
	appointment_nurse_station: string;
	appointment_doctor_name: string;
	appointment_doctor_organization_id: string;
	appointment_doctor_uuid: string;
	speciality: string;
	appointment_date: string;
	appointment_time: string;
	station_contact_number: string;
	appointment_source: string;
	lead_source: number;
	appointment_note: string;
	visit_id: string;
	visit_uuid: string;
	visit_no: string;

  co_surgeon_list: ORCoSurgeon[];
  anes_type_list: ORAnesType[] | number[];
  anesthetist_list: ORAnesthetist[];

	admission_number: string | null;
	admission_id: number | null;
	payment_type: string | null;
  procedure_code: ORProcedureCode | null;

	static mapFromFormModel(formData: ORRequestFormModel): ORRequestPayload {

		const payload = new ORRequestPayload();
    let formattedData: any = {
      id: formData.principal_diagnosis.id,
      medical_code_parent: formData.principal_diagnosis.medical_code_parent,
      medical_code_child: formData.principal_diagnosis.medical_code_child
    };
    if (Array.isArray(formData.principal_diagnosis.medical_code_child)) {
      formattedData = {
        id: formData.principal_diagnosis.id,
        medical_code_parent: formData.principal_diagnosis.medical_code_parent,
        medical_code_child: formData.principal_diagnosis.medical_code_child[0]
      };
    }

		if (formData.id) payload.id = formData.id;
		payload.or_request_type = formData.or_request_type;
		payload.operation = formData.operation;
		payload.surgery_category = formData.surgery_category;
		payload.surgery_subcategory = formData.surgery_subcategory;
		payload.priority_status = formData.priority_status;
    [payload.preferred_date,payload.preferred_time]=formatLocalDateAndTimeToUTC(formData.preferred_date,formData?.preferred_time);
    payload.approx_duration = formData.approx_duration
			? formData.approx_duration
					.split(":")
					.map(num => num.padStart(2, "0"))
					.join(":")
			: "00:00";

		payload.patient_name = formData.patient_name;
		payload.patient_id = formData.patient_id;
    payload.patient_uuid = formData.patient_uuid;
		payload.hospital_uuid = formData.hospital_uuid;
		payload.hospital_name = formData.hospital_name;
		payload.room_ids = formData.room_ids ?? [];

		payload.building_uuid = formData.building_uuid;
		payload.building_name = formData.building_name;
		payload.patient_type = formData.patient_type;
		payload.appointment_type = formData.appointment_type;
		payload.appointment_department_name = formData.appointment_department_name;
		payload.appointment_hospital_name = formData.appointment_hospital_name;
		payload.appointment_hospital_uuid = formData.appointment_hospital_uuid;
		payload.appointment_department_uuid = formData.appointment_department_uuid;
		payload.appointment_nurse_station = formData.appointment_nurse_station;
		payload.appointment_doctor_name = formData.appointment_doctor_name;
		payload.appointment_doctor_organization_id = formData.appointment_doctor_organization_id;
		payload.appointment_doctor_uuid = formData.appointment_doctor_uuid;
		payload.speciality = formData.speciality;
		payload.appointment_date = formData.appointment_date;
		payload.appointment_time = formData.appointment_time;
		payload.station_contact_number = formData.station_contact_number;
		payload.appointment_source = formData.appointment_source;
		payload.lead_source = formData.lead_source;
		payload.appointment_note = formData.appointment_note;
		payload.visit_id = formData.visit_id;
		payload.visit_uuid = formData.visit_uuid;
		payload.visit_no = formData.visit_no;
		payload.consent_form = formData.consent_form ? "Y" : "N";

		payload.department_name = formData.department_name;
		payload.department_uuid = formData.department_uuid;
		payload.nurse_station_id = formData.nurse_station_id;
		payload.nurse_station_name = formData.nurse_station_name;
		payload.surgeon_name = formData.surgeon_name;
		payload.surgeon_uuid = formData.surgeon_uuid;
		payload.co_surgeons = formData.co_surgeons;
		payload.anes_type = formData.anes_type;
		payload.anesthetists = formData.anesthetists;
    payload.principal_diagnosis = formData.principal_diagnosis?.medical_code_parent ? formattedData : null;
		payload.pre_admission_diagnosis = formData.pre_admission_diagnosis?.medical_code_parent
			? formData.pre_admission_diagnosis
			: null;
		payload.other_diagnosis = formData.other_diagnosis?.medical_code_parent ? formData.other_diagnosis : null;
		payload.pre_op_problem = formData.pre_op_problem;
		payload.pre_op_care_note = formData.pre_op_care_note;

    payload.co_surgeon_list = formData.co_surgeon_list ?? [];
    payload.anes_type_list = formData.anes_type_list ?? [];
    payload.anesthetist_list = formData.anesthetist_list ?? [];
    payload.or_request_status = formData.request_status;

		payload.admission_number = formData.admission_number;
		payload.admission_id = formData.admission_id;
		payload.payment_type = formData.payment_type;
    payload.procedure_code = formData.procedure_code?.medical_code_parent ? formData.procedure_code : null;
		return payload;
	}
}
