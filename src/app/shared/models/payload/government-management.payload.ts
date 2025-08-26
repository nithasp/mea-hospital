import { GovernmentManagementFormModel } from "../forms/government-management.form";

export class GovernmentManagementPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: GovernmentManagementFormModel): GovernmentManagementPayload {
		const payload = new GovernmentManagementPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
