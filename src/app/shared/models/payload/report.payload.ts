import { ReportFormModel } from "../forms/report.form";

export class ReportPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: ReportFormModel): ReportPayload {
		const payload = new ReportPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
