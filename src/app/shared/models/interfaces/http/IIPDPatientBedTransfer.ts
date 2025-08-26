import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IWardSetupBed } from "./IWardSetupBed";

export interface IIPDPatientBedTransfer extends IConcurrencyRequestV2 {
	admission_id: number;
	bed_info: IWardSetupBed;
	old_bed_info: IWardSetupBed;
	old_bed_status: any;
	new_bed_status: any;
	note: any;
	admission_bed_status: string;
	images: any;
	start_date_time: string;
	end_date_time: string;
	is_ipd_transfer: any;
	is_transfer: number;
}
