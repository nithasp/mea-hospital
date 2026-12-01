import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IScheduledMasterStation } from "../interfaces/http/IScheduledMasterStation";

export class ScheduleMasterStationViewModal extends ConcurrencyRequestV2 {
	scheduler_name: string;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	station_id: string;
  station_uuid: string;
	plan_type: IEnumData;
	frequency_repeats: number;
	frequency_type: IEnumData;
	slot_duration: IEnumData;
	chedule_weeks: string;
	allowed_patients: number;
	schedule_start_date: string;
	schedule_end_date: string;
	note: string;
	type: string;
	schedule_status: string;
  station_name: string;

	static mapFromHttpModel(httpData: IScheduledMasterStation): ScheduleMasterStationViewModal {
		const viewData = new ScheduleMasterStationViewModal();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.scheduler_name = httpData.scheduler_name;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.hospital_name = httpData.hospital_name;
		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.station_id = httpData.station_id;
    viewData.station_uuid = httpData.station_uuid;
		viewData.plan_type = httpData.plan_type;
		viewData.frequency_repeats = httpData.frequency_repeats;
		viewData.frequency_type = httpData.frequency_type;
		viewData.slot_duration = httpData.slot_duration;
		viewData.chedule_weeks = httpData.chedule_weeks;
		viewData.allowed_patients = httpData.allowed_patients;
		viewData.schedule_start_date = httpData.schedule_start_date;
		viewData.schedule_end_date = httpData.schedule_end_date;
		viewData.note = httpData.note;
		viewData.type = httpData.type;
		viewData.station_name = httpData.station_name;
    viewData.schedule_status = httpData.schedule_status;
    viewData.station_name = httpData.station_name;

		return viewData;
	}
}
