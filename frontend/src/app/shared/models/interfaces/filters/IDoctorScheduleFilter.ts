import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IDoctorScheduleFilter extends ICommonFiltersV2 {
	service_date?: string;
	doctor_uuid?: string[];
	hospital_uuid?: string[];
	department_uuid?: string[];
	station_uuid?: string[];
}
