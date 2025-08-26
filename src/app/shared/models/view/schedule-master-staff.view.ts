import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IScheduleMasterStaff } from "../interfaces/http/IScheduleMasterStaff";
import { EnumV2ViewModel } from "./enum-v2.view";
import { IEnumV2 } from "../interfaces/base/IEnumV2";

export class ScheduleMasterStaffViewModel extends ConcurrencyRequestV2 {
  staff_id: string;
  staff_uuid: string;
  staff_name: string;
  hospital_uuid: string;
  hospital_name: string;
  department_name: string;
  department_uuid: string;
  station_uuid: string;
  station_name: string;
  role_uuid: string;
  role_name: string;
  schedule_status: EnumV2ViewModel | string | null;
  resource_status: EnumV2ViewModel | string | null;
  hospitals: Array<string>;
  departments: Array<string>;
  speciality: Array<string>;
  hospital_details?: Array<{ uuid: string; name: string }>;
  department_details?: Array<{ uuid: string; name: string }>;

  static mapFromHttpModel(httpData: IScheduleMasterStaff): ScheduleMasterStaffViewModel {
    const viewData = new ScheduleMasterStaffViewModel();

    viewData.id = httpData.id;
    viewData.is_active = httpData.is_active;
    viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
    viewData.created_by = httpData.created_by;
    viewData.created_by_name = httpData.created_by_name;
    viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
    viewData.updated_by = httpData.updated_by;
    viewData.updated_by_name = httpData.updated_by_name;

    viewData.staff_id = httpData.staff_id;
    viewData.staff_name = httpData.staff_name;
    viewData.staff_uuid = httpData.staff_uuid;
    viewData.hospital_uuid = httpData.hospital_uuid;
    viewData.hospital_name = httpData.hospital_name;
    viewData.department_uuid = httpData.department_uuid;
    viewData.department_name = httpData.department_name;
    viewData.station_uuid = httpData.station_uuid;
    viewData.station_name = httpData.station_name;
    viewData.role_uuid = httpData.role_uuid;
    viewData.role_name = httpData.role_name;
    viewData.hospital_details = httpData.hospital_details;
    viewData.department_details = httpData.department_details;
    if(typeof httpData.schedule_status === "object" && httpData?.schedule_status?.id) {
			viewData.schedule_status = EnumV2ViewModel.mapFromHttpModel(httpData.schedule_status as IEnumV2);
		} else {
			viewData.schedule_status = httpData?.schedule_status as string | null;
		}

		if(typeof httpData.resource_status === "object" && httpData?.resource_status?.id) {
			viewData.resource_status = EnumV2ViewModel.mapFromHttpModel(httpData.resource_status as IEnumV2);
		} else {
			viewData.resource_status = httpData?.resource_status as string | null;
		}
    viewData.hospitals = httpData.hospitals ?? [];
    viewData.departments = httpData.departments ?? [];
    viewData.speciality = httpData.speciality ?? [];

    return viewData;
  }
}
