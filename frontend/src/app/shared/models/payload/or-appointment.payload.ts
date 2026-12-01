import { OrAppointmentFormModel } from "../forms/or-appointment.form";

export class OrAppointmentPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: OrAppointmentFormModel): OrAppointmentPayload {
		const payload = new OrAppointmentPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
