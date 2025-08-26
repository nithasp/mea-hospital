import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IRoomType } from "./IRoomType";
import { IWardSetupWard } from "./IWardSetupWard";

export interface IWardRoomInfo extends IConcurrencyRequestV2 {
  ward: IWardSetupWard
  room_type: IRoomType
  room_number: string
  bed_capacity: number
  note: string
  is_active: number
}
