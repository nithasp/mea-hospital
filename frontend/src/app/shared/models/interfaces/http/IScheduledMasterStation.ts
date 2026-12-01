import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumData } from "./IEnumData";

export interface IScheduledMasterStation extends IConcurrencyRequestV2 {
	scheduler_name: string;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	plan_type: IEnumData;
  station_id: string;
	frequency_repeats: number;
	frequency_type: IEnumData;
	slot_duration: IEnumData;
	chedule_weeks: string;
	allowed_patients: number;
	schedule_start_date: string;
	schedule_end_date: string;
	note: string;
	type: string;
	station_name: string;
	schedule_status: string;
}
