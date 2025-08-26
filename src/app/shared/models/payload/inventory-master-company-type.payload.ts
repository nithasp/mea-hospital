import { InventoryMasterCompanyTypeFormModel } from "../forms/inventory-master-company-type.form";

export class InventoryMasterCompanyTypePayload {
	id?: number;
  company_type_id: number;
	company_type_name: string;
	is_active: number;

	static mapFromFormModel(formData: InventoryMasterCompanyTypeFormModel): InventoryMasterCompanyTypePayload {
		const payload = new InventoryMasterCompanyTypePayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.company_type_id = formData.company_type_id;
		payload.company_type_name = formData.company_type_name

		return payload;
	}
}
