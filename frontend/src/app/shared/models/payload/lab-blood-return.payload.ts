import { formatDate } from "@shared/functions/date.functions";
import { LabBloodReturnFormModal } from "../forms/lab-blood-return-.form";

export class LabBloodReturnPayload {
	return_date_time: string;
	return_note: string;

	static mapFromFormModel(formData: LabBloodReturnFormModal): LabBloodReturnPayload {
		const date = new Date();

		let payload = new LabBloodReturnPayload();
		payload.return_date_time = formData.return_date ? `${formatDate(formData.return_date, "DD-MM-YYYY")}` : "";
		payload.return_note = formData.return_note;

		return payload as LabBloodReturnPayload;
	}
}
