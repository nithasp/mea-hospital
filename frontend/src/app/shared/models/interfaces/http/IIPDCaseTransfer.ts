import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { AdmitRequestEnumResponse, AdmitRequestRoomType, AdmitRequestWardInfo, IBookedBed } from "./IAdmitRequest";
import { IWardSetupBed } from "./IWardSetupBed";

export interface IIPDCaseTransfer extends IConcurrencyRequestV2 {
	source_doctor_uuid: string;
	source_doctor_name: string;
	target_doctor_uuid: string;
	target_doctor_name: string;
	note: string;
}
