import { formatDateTime, formatLocalDateTime } from "@shared/functions/date.functions";
import { ICorpCatalogMaster } from "../interfaces/http/ICorpCatalogMaster";
import { IConcurrencyRequestV2 } from "../interfaces/base/IConcurrencyV2";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class CorpCatalogMasterViewModel implements IConcurrencyRequestV2 {
	id: number;
	catalog_name: string;
	catalog_desc: string;
	catalog_desc_local: string;
	is_active: number;
	created_at: string;
	created_by: string;
	created_by_name: string;
	updated_at?: string;
	updated_by?: string;
	updated_by_name?: string;

	static mapFromHttpModel(httpData: ICorpCatalogMaster): CorpCatalogMasterViewModel {
		const viewData = new CorpCatalogMasterViewModel();
		viewData.id = httpData.id;
		viewData.catalog_name = httpData.catalog_name;
		viewData.catalog_desc = httpData.catalog_desc;
		viewData.catalog_desc_local = httpData.catalog_desc_local;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}
