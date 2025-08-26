import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IAppointmentManagementFilters } from "./IAppointmentManagementFilters";

export interface IScheduleMasterStaffFilters extends ICommonFiltersV2 {
	hospital_uuid?: string;
	department_uuid?: string;
	station_uuid?: string;
	station_uuids?: string[];
	station?: string[];
	speciality_uuid?: string;
	schedule_status?: number[];
	resource_status?: number[];
  role_name?: string[];
	hospital?: string[];
	department?: string[];
	date_range?: {
		type: string;
		date?: string;
		date_from?: string;
		date_to?: string;
	};
}

export interface ISchedulePlanFilters extends ICommonFiltersV2 {
	date_range?: {
		type: string;
		date?: string;
		date_from?: string;
		date_to?: string;
	};
	appointment_date_range?: {
		type: string;
		date?: string;
		date_from?: string;
		date_to?: string;
	};
	doctor_uuid?: string[];
	hospital_uuid?: string;
	department_uuid?: string;
	station_uuid?: string;
	staff_type?: string;
}

export interface IScheduleMasterFilters extends ICommonFiltersV2 {
	station_uuid?: string;
	doctor_uuid?: string;
	date_range?: {
		type: string;
		date?: string;
		date_from?: string;
		date_to?: string;
	};
}

export interface IScheduleAppointmentFilters extends ICommonFiltersV2 {
  appointment_type?: number[];
  appointment_status?: number[];
  hospital_uuid?: string;
  department_uuid?: string;
  station_uuid?: string;
  doctor_uuid?: string;
  patient_registration_status?: number[];
  appointment_confirm_status?: number[];
  appointment_date?: string;
	patient_uuid?: string;
	appointment_date_range?: {
		type: string;
    date?: string;
		date_from: string;
		date_to: string;
	};
  mas_schedule_id?: number[];
  scheduler_station_id?: number[];
  start_time?: string;
  end_time?: string;
}
