import { LabBloodDisposeFormModal } from "../forms/lab-blood-dispose.form";
import { formatDate } from "@shared/functions/date.functions";

export class LabBloodDisposePayload {
	id: number;
	disposed_reason: string;
	disposed_date: string;
	disposed_time: string;
	disposed_note: string;

	static mapFromFormModel(formData: LabBloodDisposeFormModal): LabBloodDisposePayload {
		let payload = new LabBloodDisposePayload();
		payload.id = formData.id;
		payload.disposed_reason = formData.disposed_reason;
		payload.disposed_date = formData.disposed_date ? formatDate(formData.disposed_date, "DD-MM-YYYY") : "";
		payload.disposed_time = formData.disposed_time ? `${formData.disposed_time}:00` : "";
		payload.disposed_note = formData.disposed_note;

		return payload as LabBloodDisposePayload;
	}
}
