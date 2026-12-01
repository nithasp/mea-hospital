import { LabBloodDispatchFormModal } from "../forms/lab-blood-dispatch.form";
import { formatDate } from "@shared/functions/date.functions";
import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";

export class LabBloodDispatchPayload {
	reserved_id_list: number[];
	dispatched_note: string;
	dispatched_date: string;
	collector_uuid: string;
	collector_staff_id: string;

	static mapFromFormModel(formData: LabBloodDispatchFormModal): LabBloodDispatchPayload {
		let payload = new LabBloodDispatchPayload();
		payload.reserved_id_list = formData.reserved_id_list;
		payload.dispatched_note = formData.dispatched_note ? formData.dispatched_note : "";
		payload.dispatched_date = formData.dispatched_date ? formatDate(formData.dispatched_date, "DD-MM-YYYY") : "";
		payload.collector_uuid = formData.collector_uuid ? formData.collector_uuid : "";
		payload.collector_staff_id = formData.collector_staff_id ? formData.collector_staff_id : "";

		return payload as LabBloodDispatchPayload;
	}
}
