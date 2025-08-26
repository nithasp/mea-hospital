import { Person } from "@shared/models/view/person.view";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IDoctorDutySchedule extends IConcurrencyRequestV2 {
	department_uuid: string;
	department_name: string;
	hospital_uuid: string;
	hospital_name: string;
	station_uuid: string;
	station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	service_date: string;
	time_details: TimeDetail[];
	appointment_count: number;
}

export interface TimeDetail {
	start_time: string;
	end_time: string;
}
