import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpPatientBillingCode } from "../interfaces/http/ICorpPatientBillingCode";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class CorpPatientBillingCodeViewModel extends ConcurrencyRequestV2 {
	code_id: any;
	code_name_en: string;
	condition_price: any;
	code_name_th: string;
	override status: any;
	start_date: string;
	override is_active: number;
	description: string;
	catalog_price?: number;
	condition_price_name?: string;
	catalog_price_name: string;

	static mapFromHttpModel(httpData: ICorpPatientBillingCode): CorpPatientBillingCodeViewModel {
		const viewData = new CorpPatientBillingCodeViewModel();

		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.id = httpData.id;
		viewData.code_id = httpData.code_id;
		viewData.code_name_en = httpData.english_name;
		viewData.code_name_th = httpData.local_name;
		viewData.condition_price = httpData.condition_price;
		viewData.status = httpData.status;
		viewData.start_date = httpData?.start_date_input;
		viewData.description = httpData.description;
		viewData.is_active = httpData.is_active;
		viewData.catalog_price = httpData.catalog_price;
		viewData.catalog_price_name = httpData.catalog_price_name;
		viewData.condition_price_name = httpData.condition_price_name;
		return viewData;
	}
}
