import { formatLocalDateTime } from "@shared/functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IIPDPatientBedTransfer } from "../interfaces/http/IIPDPatientBedTransfer";
import { IWardSetupBed } from "../interfaces/http/IWardSetupBed";

// export class IIpdPatientBedTransferView extends ConcurrencyRequestV2 {
// 	admission_id: number;
// 	bed_info: IWardSetupBed;
// 	old_bed_info: IWardSetupBed;
// 	old_bed_status: any;
// 	new_bed_status: any;
// 	note: any;
// 	admission_bed_status: string;
// 	images: any;
// 	start_date_time: string;
// 	end_date_time: string;
// 	is_ipd_transfer: any;
// 	is_transfer: number;
// }

export class IpdPatientBedTransferViewModel extends ConcurrencyRequestV2{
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
	isRecentHold?:boolean;


	static mapFromHttpModel(httpData: IIPDPatientBedTransfer): IpdPatientBedTransferViewModel {
		const viewData = new IpdPatientBedTransferViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.admission_id = httpData.admission_id;
		viewData.bed_info = httpData.bed_info;
		viewData.old_bed_info = httpData.old_bed_info;
		viewData.old_bed_status = httpData.old_bed_status;
		viewData.new_bed_status = httpData.new_bed_status;
		viewData.note = httpData.note;
		viewData.admission_bed_status = httpData.admission_bed_status;
		viewData.images = httpData.images;
		viewData.start_date_time = httpData.start_date_time;
		viewData.is_ipd_transfer = httpData.is_ipd_transfer;
		viewData.is_transfer = httpData.is_transfer;

		return viewData;
	}
}
