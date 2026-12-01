import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IRoomInfo extends IConcurrencyRequestV2 {
  room_name: string;
  room_id: string;
  hospital_uuid: string;
  organization_uuid: string;
}

export interface IOrRoom extends IConcurrencyRequestV2 {
  room_info: IRoomInfo;
}
