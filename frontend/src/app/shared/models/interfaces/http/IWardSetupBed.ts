import { Person } from "@shared/models/view/person.view";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IBedAdmissionInfo } from "./IBedAdmissionInfo";
import { ICharges } from "./ICharges";
import { IEnumData } from "./IEnumData";
import { IWardRoomInfo } from "./IWardRoomInfo";

export interface IWardSetupBed extends IConcurrencyRequestV2 {
  bed_no: string
  bed_status: IEnumData
  bed_duration: string
  bed_daily_charge: ICharges
  bed_hospital_charge: ICharges
  bed_nursing_charge: ICharges
  bed_other_charge: ICharges
  room_info: IWardRoomInfo
  admission_info: IBedAdmissionInfo;
  patientid_ulid?: Person
}
