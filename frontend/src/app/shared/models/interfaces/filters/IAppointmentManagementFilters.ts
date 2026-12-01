import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IAppointmentManagementFilters extends ICommonFiltersV2 {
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
		type: "range";
		date_from: string;
		date_to: string;
	};
	date_range?: {
		type: "range";
		date_from: string;
		date_to: string;
	};
	mas_schedule_id?: number[];
	start_time?: string;
	end_time?: string;
  medical_code_parent_id?: string;
  medical_code_id?: string;
}
