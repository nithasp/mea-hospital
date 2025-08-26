import { LabBloodStockFormModal } from "../forms/lab-blood-stock.form";
import { formatDate } from "@shared/functions/date.functions";
export class LabBloodStockPayload {
	bag_no: string;
	bag_type: number;
	blood_type: number;
	blood_group: number;
	blood_rh_factor: number;
	collected_date: string;
	expiry_date: string;
	stock_note: string;
	stock_status: string;

	static mapFromFormModel(formData: LabBloodStockFormModal): LabBloodStockPayload {
		let payload = new LabBloodStockPayload();
		payload.bag_no = formData.bag_no;
		payload.bag_type = formData.bag_type;
		payload.blood_type = formData.blood_type;
		payload.blood_group = formData.blood_group;
		payload.blood_rh_factor = formData.blood_rh_factor;
		payload.collected_date = formData.collected_date ? formatDate(formData.collected_date, "DD-MM-YYYY") : "";
		payload.expiry_date = formData.expiry_date ? formatDate(formData.expiry_date, "DD-MM-YYYY") : "";
		payload.stock_note = formData.stock_note;
		payload.stock_status = formData.stock_status;

		return payload as LabBloodStockPayload;
	}
}
