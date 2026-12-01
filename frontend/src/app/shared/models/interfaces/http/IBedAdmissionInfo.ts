import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumData } from "./IEnumData";
import { IRoomType } from "./IRoomType";
import { IWardSetupWard } from "./IWardSetupWard";

export interface IBedAdmissionInfo extends IConcurrencyRequestV2{
  admission_ref: string | null;
  admit_status: IEnumData;
  admit_type: IEnumData;
  note: string;
  patient_id: string;
  patient_name: string;
  patient_status: number;
  room_type: IRoomType;
  severity_status: IEnumData;
  start_date: string;
  start_time: string;
  ward_info: IWardSetupWard;
  id: number;
}