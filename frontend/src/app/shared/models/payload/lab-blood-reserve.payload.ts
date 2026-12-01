import { LabBloodReserveFormModal } from "../forms/lab-blood-reserve-.form";
import { formatDate } from "@shared/functions/date.functions";

export class LabBloodReservePayload {
	patient_uuid: number;
	stock_id: number;
	patient_blood_group: number;
	patient_blood_rh_factor: number;
	reserved_status: string;
	reserved_date: string;
	transfusion_date: string;
	reserved_note: string;

	static mapFromFormModel(formData: LabBloodReserveFormModal): LabBloodReservePayload {
		let payload = new LabBloodReservePayload();
		payload.patient_uuid = formData.patient_id;
		payload.patient_blood_group = formData.patient_blood_group;
		payload.patient_blood_rh_factor = formData.patient_blood_rh_factor;
		payload.reserved_date = formData.reserved_date ? formatDate(formData.reserved_date, "DD-MM-YYYY") : "";
		payload.transfusion_date = formData.transfusion_date ? formatDate(formData.transfusion_date, "DD-MM-YYYY") : "";
		payload.reserved_note = formData.reserved_note;

		return payload as LabBloodReservePayload;
	}
}
