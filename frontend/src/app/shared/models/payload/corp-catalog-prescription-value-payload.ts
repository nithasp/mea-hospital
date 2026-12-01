import {
	CorpCatalogPrescriptionFrequencyFormModel,
	CorpCatalogPrescriptionIntakeFormModel,
	CorpCatalogPrescriptionIntakeOptionFormModel,
	CorpCatalogPrescriptionRouteActionFormModel,
	CorpCatalogPrescriptionRouteFormModel
} from "../forms/corp-catalog-prescription-value.form";

export class CorpCatalogPrescriptionRoutePayload {
	id?: number;
	route_name: string;
	route_name_local: string;
	action_list: CorpCatalogPrescriptionRouteActionPayload[];
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogPrescriptionRouteFormModel): CorpCatalogPrescriptionRoutePayload {
		const payload = new CorpCatalogPrescriptionRoutePayload();
		payload.id = formData.id;
		payload.route_name = formData.route_name;
		payload.route_name_local = formData.route_name_local;
		payload.is_active = Number(formData.is_active);

		payload.action_list = formData.action_list.map(row => {
			row.is_active = Number(row.is_active);

			return row;
		});

		if (!payload.id) delete payload.id;

		return payload;
	}
}

export class CorpCatalogPrescriptionRouteActionPayload {
	id?: number;
	action_name: string;
	action_name_local: string;
	is_active: number;

	static mapFromFormModel(
		formData: CorpCatalogPrescriptionRouteActionFormModel
	): CorpCatalogPrescriptionRouteActionPayload {
		const payload = new CorpCatalogPrescriptionRouteActionPayload();
		payload.id = formData.id;
		payload.action_name = formData.action_name;
		payload.action_name_local = formData.action_name_local;
		payload.is_active = Number(formData.is_active);

		if (!payload.id) delete payload.id;

		return payload;
	}
}
export class CorpCatalogPrescriptionFrequencyPayload {
	id?: number;
	frequency_name: string;
	frequency_name_local: string;
	quantity: number;
	is_active: number;
	is_prn: 1 | 0;
	frequency_time: Array<string>;

	static mapFromFormModel(
		formData: CorpCatalogPrescriptionFrequencyFormModel
	): CorpCatalogPrescriptionFrequencyPayload {
		const payload = new CorpCatalogPrescriptionFrequencyPayload();
		payload.id = formData.id as number;
		payload.frequency_name = formData.frequency_name as string;
		payload.frequency_name_local = formData.frequency_name_local as string;
		payload.quantity = formData.quantity as number;
		payload.is_active = Number(formData.is_active);
		payload.is_prn = (formData.ipd_standard_time!.is_prn as boolean) ? 1 : 0;
		payload.frequency_time = payload.is_prn ? [] : formData.ipd_standard_time.frequency_time;

		if (!payload.id) delete payload.id;

		return payload;
	}
}

export class CorpCatalogPrescriptionIntakePayload {
	id?: number;
	intake_name: string;
	intake_name_local: string;
	option_list: CorpCatalogPrescriptionIntakeOptionPayload[];
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogPrescriptionIntakeFormModel): CorpCatalogPrescriptionIntakePayload {
		const payload = new CorpCatalogPrescriptionIntakePayload();
		payload.id = formData.id;
		payload.intake_name = formData.intake_name;
		payload.intake_name_local = formData.intake_name_local;
		payload.is_active = Number(formData.is_active);

		payload.option_list = formData.option_list.map(row => {
			row.is_active = Number(row.is_active);

			return row;
		});

		if (!payload.id) delete payload.id;

		return payload;
	}
}

export class CorpCatalogPrescriptionIntakeOptionPayload {
	id?: number;
	option_name: string;
	option_name_local: string;
	is_active: number;

	static mapFromFormModel(
		formData: CorpCatalogPrescriptionIntakeOptionFormModel
	): CorpCatalogPrescriptionIntakeOptionPayload {
		const payload = new CorpCatalogPrescriptionIntakeOptionPayload();
		payload.id = formData.id;
		payload.option_name = formData.option_name;
		payload.option_name_local = formData.option_name_local;
		payload.is_active = Number(formData.is_active);

		if (!payload.id) delete payload.id;

		return payload;
	}
}
