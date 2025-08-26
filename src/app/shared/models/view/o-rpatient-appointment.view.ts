import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IORPatientAppointment } from "../interfaces/http/IORPatientAppointment";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class ORPatientAppointmentViewModel extends ConcurrencyRequestV2 {
  
  appointment_type: string;
  appointment_source: number;
  department_uuid: string;
	department_name: string;
  nurse_station_uuid: string;
	nurse_station_name: string;
  doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
  specialty_uuid: string;
  specialty_name: string;
  date: string;
  time: string;
  station_contact_number: string;
  lead_source: number;
  appointment_note: string;

	static mapFromHttpModel(httpData: IORPatientAppointment): ORPatientAppointmentViewModel {
		const viewData = new ORPatientAppointmentViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
    viewData.appointment_type = httpData.appointment_type;
    viewData.appointment_source = httpData.appointment_source;
    viewData.department_uuid = httpData.department_uuid;
	  viewData.department_name = httpData.department_name;
    viewData.nurse_station_uuid = httpData.nurse_station_uuid;
	  viewData.nurse_station_name = httpData.nurse_station_name;
    viewData.doctor_uuid = httpData.doctor_uuid;
	  viewData.doctor_name = httpData.doctor_name;
	  viewData.doctor_organization_id = httpData.doctor_organization_id;
    viewData.specialty_uuid = httpData.specialty_uuid;
    viewData.specialty_name = httpData.specialty_name;
    viewData.date = httpData.date;
    viewData.time = httpData.time;
    viewData.station_contact_number = httpData.station_contact_number;
    viewData.lead_source = httpData.lead_source;
    viewData.appointment_note = httpData.appointment_note;

		return viewData;
	}
}
