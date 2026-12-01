import { IConsultAppointment } from "../interfaces/http/IConsultAppointment";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";

export class ConsultAppointmentViewModel extends ConcurrencyRequestV2 {
	
  type: number;
  consult_type: number;
	department_uuid: string;
	department_name: string;
	nurse_station_uuid: string;
	nurse_station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
	date: string;
	time: string;
  priority: number;
	primary_doctor_note: string;
	station_contact_number: string;
	appointment_source: number;
	lead_source: number;
	doctor_note: string;
	consult_physical_therapist: string;
	physical_therapist_reason: number;

	static mapFromHttpModel(httpData: IConsultAppointment): ConsultAppointmentViewModel {
		const viewData = new ConsultAppointmentViewModel();
		viewData.type = httpData.type;
		viewData.consult_type = httpData.consult_type;
		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.nurse_station_uuid = httpData.nurse_station_uuid;
		viewData.nurse_station_name = httpData.nurse_station_name;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.doctor_organization_id = httpData.doctor_organization_id;
		viewData.date = httpData.date;
		viewData.time = httpData.time;
		viewData.priority = httpData.priority;
		viewData.primary_doctor_note = httpData.primary_doctor_note;
		viewData.station_contact_number = httpData.station_contact_number;
		viewData.appointment_source = httpData.appointment_source;
		viewData.lead_source = httpData.lead_source;
		viewData.doctor_note = httpData.doctor_note;
		viewData.consult_physical_therapist = httpData.consult_physical_therapist;
		viewData.physical_therapist_reason = httpData.physical_therapist_reason;

    viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		return viewData;
	}
}
