import { parseDate } from '@shared/functions';
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IPatientAppointment, IPatientAppointmentEnum } from "../interfaces/http/IPatientAppointment";
import { formatLocalDateTime, parseAndFormatOrderDate } from "@shared/functions/date.functions";
import { PreOrderViewModel } from "./pre-order.view";
import { DATETIME_DISPLAY_FORMAT } from '@shared/constants/date-time';
import { IRoomV2 } from '../interfaces/IRoomV2';

export class PatientAppointmentViewModel extends ConcurrencyRequestV2 {
	organization_uuid: string;
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
	visit_uuid: string;
	visit_number: number;
	parent_visit_uuid: string;
	parent_visit_number: number;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	appointment_type: IPatientAppointmentEnum;
	station_contact_number: string;
	lead_source: IPatientAppointmentEnum;
	appointment_source: IPatientAppointmentEnum;
	appointment_status: IPatientAppointmentEnum;
	appointment_date: string;
	appointment_start_time: string;
	appointment_end_time: string;
	appointment_note: string;
	pre_order_request: PreOrderViewModel;
	appointment_confirm_status: number;
	confirmed_date_time: string;
	rescheduled_note: string;
  citizen_id: string | null;
  passport_id: string | null;
  schedule_doctor_id: number | null;
  schedule_station_id: number | null;
	apt_sort_key: number;
  cancel_reason: string | null;
  room: string | null;
  room_local: string | null;
	room_details: IRoomV2 | null;
	room_name: string | null;
	room_number: string | null;


	telemedShippingType: number | null;
	telemedShippingTypeValue: string | null;
	telemedShippingOutlet: number | null;
	telemedShippingPrimaryAddress: string | null;
	telemedShippingAddress: string | null;
	telemedMeetingUrl: string | null;
	tempHn: string | null;

	static mapFromHttpModel(httpData: IPatientAppointment): PatientAppointmentViewModel {
		const viewData = new PatientAppointmentViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.organization_uuid = httpData.organization_uuid;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.patient_name = httpData.patient_name;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.visit_number = httpData.visit_number;
		viewData.parent_visit_uuid = httpData.parent_visit_uuid;
		viewData.parent_visit_number = httpData.parent_visit_number;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.hospital_name = httpData.hospital_name;
		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.station_uuid = httpData.station_uuid;
		viewData.station_name = httpData.station_name;
		viewData.appointment_type = httpData.appointment_type ?? {};
		viewData.station_contact_number = httpData.station_contact_number;
    viewData.room = httpData?.room_number;
    viewData.room_local= httpData?.room_number_local;
    viewData.room_details = httpData.room_details;
    viewData.room_name = httpData.room_name;
    viewData.room_number = httpData.room_number;
		viewData.lead_source = httpData.lead_source ?? {};
		viewData.appointment_source = httpData.appointment_source ?? {};
		viewData.appointment_status = httpData.appointment_status ?? {};
		viewData.appointment_date = httpData.appointment_date;
		viewData.appointment_start_time = httpData.appointment_start_time;
		viewData.appointment_end_time = httpData.appointment_end_time;
		viewData.appointment_note = httpData.appointment_note;
		viewData.pre_order_request = httpData.pre_order
			? (PreOrderViewModel.mapFromHttpModel(httpData.pre_order) as PreOrderViewModel)
			: ({} as PreOrderViewModel);
		viewData.appointment_confirm_status = httpData.appointment_confirm_status;
		viewData.confirmed_date_time = httpData?.confirmed_date_time ? parseAndFormatOrderDate(httpData.confirmed_date_time!, "DD-MM-YYYY HH:mm") : "";
		viewData.rescheduled_note = httpData.rescheduled_note;
    viewData.citizen_id = httpData.citizen_id;
    viewData.passport_id = httpData.passport_id;
    viewData.schedule_doctor_id = httpData.schedule_doctor_plan_details?.id ?? null;
    viewData.schedule_station_id = httpData.scheduler_station_plan_details?.id ?? null;
		viewData.apt_sort_key = Number((parseDate(viewData?.appointment_date, "DD-MM-YYYY", "YYYY-MM-DD")?.replaceAll("-", "") ?? "0") + (viewData?.appointment_start_time?.replaceAll(":", "") ?? "0"));
    viewData.cancel_reason = httpData?.cancel_note;

    if (httpData.telemedShippingType) {
			viewData.telemedShippingType = httpData.telemedShippingType.idInt;
			viewData.telemedShippingTypeValue = httpData.telemedShippingType.label;
		}
		viewData.telemedShippingOutlet = httpData.telemedShippingOutlet;
		viewData.telemedShippingPrimaryAddress = httpData.telemedShippingPrimaryAddress;
		viewData.telemedShippingAddress = httpData.telemedShippingAddress;
		viewData.telemedMeetingUrl = httpData.telemedMeetingUrl;
		return viewData;
	}
}
