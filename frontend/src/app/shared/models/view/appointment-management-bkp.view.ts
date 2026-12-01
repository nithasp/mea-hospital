import {
	AppointmentType,
	IAppointmentManagement,
	LeadSource,
	PatientRegistrationStatus
} from "../interfaces/http/IAppointmentManagement";
import { IPreOrder } from "../interfaces/http/IPreOrder";

export class AppointmentManagementViewModel {
	id: number;
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
	visit_uuid: string | null;
	visit_number: number | null;
	parent_visit_uuid: string;
	parent_visit_number: number;
	hospital_uuid: string;
	organization_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	station_contact_number: string;
	doctor_uuid: string;
	doctor_name: string;
	schedule_plan_id: number | null;
	appointment_type: AppointmentType;
	appointment_status: AppointmentType;
	appointment_source: AppointmentType;
	lead_source: LeadSource;
	appointment_date: string;
	appointment_start_time: string;
	appointment_end_time: string;
	appointment_note: string | null;
	cancel_note: string | null;
	is_active: number;
	pre_order: IPreOrder;
	temp_hn: string | null;
	patient_registration_status: PatientRegistrationStatus;

	static mapFromHttpModel(httpData: IAppointmentManagement): AppointmentManagementViewModel {
		let viewData = new AppointmentManagementViewModel();
		viewData.id = httpData.id;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.patient_name = httpData.patient_name;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.visit_number = httpData.visit_number;
		viewData.parent_visit_uuid = httpData.parent_visit_uuid;
		viewData.parent_visit_number = httpData.parent_visit_number;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.organization_uuid = httpData.organization_uuid;
		viewData.hospital_name = httpData.hospital_name;
		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.station_uuid = httpData.station_uuid;
		viewData.station_name = httpData.station_name;
		viewData.station_contact_number = httpData.station_contact_number;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.schedule_plan_id = httpData.schedule_plan_id;
		viewData.appointment_type = httpData.appointment_type;
		viewData.appointment_status = httpData.appointment_status;
		viewData.appointment_source = httpData.appointment_source;
		viewData.lead_source = httpData.lead_source;
		viewData.appointment_date = httpData.appointment_date;
		viewData.appointment_start_time = httpData.appointment_start_time;
		viewData.appointment_end_time = httpData.appointment_end_time;
		viewData.appointment_note = httpData.appointment_note;
		viewData.cancel_note = httpData.cancel_note;
		viewData.is_active = httpData.is_active;
		viewData.pre_order = httpData.pre_order;
		viewData.temp_hn = httpData.temp_hn;
		viewData.patient_registration_status = httpData.patient_registration_status;

		return viewData;
	}
}
