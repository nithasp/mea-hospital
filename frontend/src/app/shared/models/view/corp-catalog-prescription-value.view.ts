import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import {
	ICorpCatalogPrescriptionFrequency,
	ICorpCatalogPrescriptionIntake,
	ICorpCatalogPrescriptionIntakeOption,
	ICorpCatalogPrescriptionRoute,
	ICorpCatalogPrescriptionRouteAction
} from "../interfaces/http/ICorpCatalogPrescriptionValue";

export class CorpCatalogPrescriptionRouteViewModel extends ConcurrencyRequestV2 {
	route_name: string;
	route_name_local: string;
	action_list: ICorpCatalogPrescriptionRouteAction[];

	static mapFromHttpModel(httpData: ICorpCatalogPrescriptionRoute): CorpCatalogPrescriptionRouteViewModel {
		const viewData = new CorpCatalogPrescriptionRouteViewModel();
		viewData.id = httpData.id;
		viewData.route_name = httpData.route_name;
		viewData.route_name_local = httpData.route_name_local;
		viewData.action_list = httpData.action_list;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}

export class CorpCatalogPrescriptionRouteActionViewModel extends ConcurrencyRequestV2 {
	action_name: string;
	action_name_local: string;

	static mapFromHttpModel(httpData: ICorpCatalogPrescriptionRouteAction): CorpCatalogPrescriptionRouteActionViewModel {
		const viewData = new CorpCatalogPrescriptionRouteActionViewModel();
		viewData.id = httpData.id;
		viewData.action_name = httpData.action_name;
		viewData.action_name_local = httpData.action_name_local;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}

export class CorpCatalogPrescriptionFrequencyViewModel extends ConcurrencyRequestV2 {
	frequency_name: string;
	frequency_name_local: string;
	quantity: number;
  is_prn: number;
	frequency_time_obj: Array<string>;

	static mapFromHttpModel(httpData: ICorpCatalogPrescriptionFrequency): CorpCatalogPrescriptionFrequencyViewModel {
		const viewData = new CorpCatalogPrescriptionFrequencyViewModel();
		viewData.id = httpData.id;
		viewData.frequency_name = httpData.frequency_name;
		viewData.frequency_name_local = httpData.frequency_name_local;
		viewData.quantity = httpData.quantity;
		viewData.is_prn = httpData.is_prn;
		viewData.frequency_time_obj = httpData.frequency_time_obj;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}

export class CorpCatalogPrescriptionIntakeViewModel extends ConcurrencyRequestV2 {
	intake_name: string;
	intake_name_local: string;
	option_list: ICorpCatalogPrescriptionIntakeOption[];

	static mapFromHttpModel(httpData: ICorpCatalogPrescriptionIntake): CorpCatalogPrescriptionIntakeViewModel {
		const viewData = new CorpCatalogPrescriptionIntakeViewModel();
		viewData.id = httpData.id;
		viewData.intake_name = httpData.intake_name;
		viewData.intake_name_local = httpData.intake_name_local;
		viewData.option_list = httpData.option_list;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}

export class CorpCatalogPrescriptionIntakeOptionViewModel extends ConcurrencyRequestV2 {
	option_name: string;
	option_name_local: string;

	static mapFromHttpModel(
		httpData: ICorpCatalogPrescriptionIntakeOption
	): CorpCatalogPrescriptionIntakeOptionViewModel {
		const viewData = new CorpCatalogPrescriptionIntakeOptionViewModel();
		viewData.id = httpData.id;
		viewData.option_name = httpData.option_name;
		viewData.option_name_local = httpData.option_name_local;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}
