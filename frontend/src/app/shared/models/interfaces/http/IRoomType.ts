import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IRoomType extends IConcurrencyRequestV2 {
  id: number;
  is_active: number;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string;
  deleted_by: string;
  created_by_name: string;
  updated_by_name: string;
  deleted_by_name: string;
  room_type: string;
  hospital_uuid: string;
  hospital_name: string;
  department_uuid: string;
  department_name: string;
}
