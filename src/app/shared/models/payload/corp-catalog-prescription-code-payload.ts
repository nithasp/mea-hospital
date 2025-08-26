import { CorpCatalogPrescriptionCodeFormModel } from "../forms/corp-catalog-prescription-code.form";

export class CorpCatalogPrescriptionCodePayload {
	id?: number;
	prescription_code: string;
	route: number;
	dispensing_qty: number;
	dispensing_unit: number;
	frequency: number;
	intake_list: {
		intake_id: number;
		intake_option_id: number[];
	};
	dispense_every: string;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogPrescriptionCodeFormModel): CorpCatalogPrescriptionCodePayload {
		const payload = new CorpCatalogPrescriptionCodePayload();

		payload.id = formData.id;
		payload.prescription_code = formData.prescription_code;
		payload.route = formData.route;
		payload.dispensing_qty = formData.dispensing_qty;
		payload.dispensing_unit = formData.dispensing_unit;
		payload.frequency = formData.frequency;
		payload.intake_list = formData.intake_list;
		payload.dispense_every = formData.dispense_every;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
