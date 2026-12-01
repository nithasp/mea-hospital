import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

export interface IScheduleMasterStaff extends IConcurrencyRequestV2 {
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
  schedule_status: IEnumV2 | string | null;
  resource_status: IEnumV2 | string | null;
  hospitals: Array<string>;
  departments: Array<string>;
  speciality: Array<string>;
  hospital_details?: Array<{ uuid: string; name: string }>;
  department_details?: Array<{ uuid: string; name: string }>;
}

