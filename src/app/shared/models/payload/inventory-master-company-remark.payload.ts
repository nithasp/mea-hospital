import { InventoryMasterCompanyRemarkFormModel } from "../forms/inventory-master-company-remark.form";

export class InventoryMasterCompanyRemarkPayload {
	id?: number;
  company_remark_id: number;
	company_remark_name: string;
	is_active: number;

	static mapFromFormModel(formData: InventoryMasterCompanyRemarkFormModel ): InventoryMasterCompanyRemarkPayload {
		const payload = new InventoryMasterCompanyRemarkPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

    payload.company_remark_id = formData.company_remark_id;
		payload.company_remark_name = formData.company_remark_name

		return payload;
	}
}
