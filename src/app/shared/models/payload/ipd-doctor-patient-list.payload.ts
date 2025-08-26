import { AdmitRequestEnumResponse, AdmitRequestRoomType, AdmitRequestWardInfo } from "../interfaces/http/IAdmitRequest";
import { IWardSetupBed } from "../interfaces/http/IWardSetupBed";
import { IPDDoctorPatientListViewModel } from "../view/ipd-doctor-patient-list.view";

export class IPDDoctorPatientListPayload {
	id: number;
	patient_id: string;
  patient_uuid: string;
  patient_name: string;
  citizen_id: string;
  employee_id: string;
  profile_pic: string;
  hospital_uuid: string;
  hospital_name: string;
  department_uuid: string;
  department_name: string;
  doctor_uuid: string;
  doctor_name: string;
  station_uuid: string;
  station_name: string;
  note: string;
  cancel_note: string;
  room_type: number[] | null;
  ward_info: number[];
  admit_status: number;
  admit_type: number;
  severity_status: number;
  patient_status: number;
  is_active: number;
  start_date?: string;
  npo: number;
  start_time?: string;
  is_started_treatment: number;
  is_admitted: number;
  visit_uuid: string;
  visit_id: number;

	static mapFromViewModel(
		viewData: IPDDoctorPatientListViewModel
	): IPDDoctorPatientListPayload {
		const payload: IPDDoctorPatientListPayload = new IPDDoctorPatientListPayload();

		payload.id = viewData.id ?? undefined;

		payload.patient_id = viewData.patient_id;
		payload.patient_uuid = viewData.patient_uuid;
		payload.patient_name = viewData.patient_name;
		payload.hospital_uuid = viewData.hospital_uuid;
		payload.hospital_name = viewData.hospital_name;
		payload.department_uuid = viewData.department_uuid;
		payload.department_name = viewData.department_name;
		payload.doctor_uuid = viewData.doctor_uuid;
		payload.doctor_name = viewData.doctor_name;
		payload.station_uuid = viewData.station_uuid;
		payload.station_name = viewData.station_name;
		payload.note = viewData.note;
		payload.room_type = viewData.room ? viewData.room.map(row => row.room.id) : null;
		payload.ward_info = viewData.ward.map(row => row.ward.id);
		payload.admit_status = viewData.admit_status.id;
		payload.admit_type = viewData.admit_type.id;
		payload.severity_status = viewData.severity_status.id;
		payload.patient_status = viewData.patient_status;
		payload.is_active = viewData.is_active;
		payload.start_date = viewData.start_date;
		payload.npo = viewData.npo;
		payload.start_time = viewData.start_time;
		payload.is_started_treatment = Number(viewData.is_started_treatment);
		payload.is_admitted = Number(viewData.is_admitted);
		payload.visit_uuid = viewData.visit_uuid;
		payload.visit_id = viewData.visit_id;


		return payload;
	}
}
