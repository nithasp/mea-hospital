import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IRoomType } from "./IRoomType";
import { IWardSetupWard } from "./IWardSetupWard";

export interface IWardSetupInPatient extends IConcurrencyRequestV2 {
	ward: IWardSetupWard | null;
	room_type: IRoomType;
	room_number: string | null;
	bed_capacity: number | null;
	note: string | null;
}

interface RoomType extends IConcurrencyRequestV2 {
  id: number;
  room_type: string | null;
}
