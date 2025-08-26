import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpCatalogPrescriptionCode } from "../interfaces/http/ICorpCatalogPrescriptionCode";
import {
	ICorpCatalogPrescriptionFrequency,
	ICorpCatalogPrescriptionIntake,
	ICorpCatalogPrescriptionRoute
} from "../interfaces/http/ICorpCatalogPrescriptionValue";
import { ICorpCatalogUnit } from "../interfaces/http/ICorpCatalogUnit";

export class CorpCatalogPrescriptionCodeViewModel extends ConcurrencyRequestV2 {
	prescription_code: string;
	route: number;
	route_obj: ICorpCatalogPrescriptionRoute;
	dispensing_qty: number;
	dispensing_unit: number;
	dispensing_unit_obj: ICorpCatalogUnit;
	frequency: number;
	frequency_obj: ICorpCatalogPrescriptionFrequency;
	intake_list: {
		intake_id: number;
		intake_option_id: number[];
	};
	intake_list_obj: {
		intake_name: string;
		intake_name_local: string;
		option_list: {
			id: number;
			option_name: string;
			option_name_local: string;
		}[];
	};
	dispense_every: string;

	static mapFromHttpModel(httpData: ICorpCatalogPrescriptionCode): CorpCatalogPrescriptionCodeViewModel {
		const viewData = new CorpCatalogPrescriptionCodeViewModel();

		viewData.id = httpData.id;
		viewData.prescription_code = httpData.prescription_code;
		viewData.route = httpData.route;
		viewData.route_obj = httpData.route_obj;
		viewData.dispensing_qty = httpData.dispensing_qty;
		viewData.dispensing_unit = httpData.dispensing_unit;
		viewData.dispensing_unit_obj = httpData.dispensing_unit_obj;
		viewData.frequency = httpData.frequency;
		viewData.frequency_obj = httpData.frequency_obj;
		viewData.intake_list = httpData.intake_list;
		viewData.intake_list_obj = {
			intake_name: httpData.intake_list_obj.intake_name,
			intake_name_local: httpData.intake_list_obj.intake_local,
			option_list: httpData?.intake_list_obj?.intake_option_value?.map(row => ({
				id: row.intake_option_id,
				option_name: row.intake_option_name,
				option_name_local: row.intake_option_local
			})) ?? []
		};
		viewData.dispense_every = httpData.dispense_every;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}
