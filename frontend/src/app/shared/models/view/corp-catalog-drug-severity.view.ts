import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpCatalogDrugSeverity } from "../interfaces/http/ICorpCatalogDrugSeverity";

export class CorpCatalogDrugSeverityViewModel extends ConcurrencyRequestV2 {
	severity_type: string;
	color_code: string;
	severity_status: number;

	static mapFromHttpModel(httpData: ICorpCatalogDrugSeverity): CorpCatalogDrugSeverityViewModel {
		const viewData = new CorpCatalogDrugSeverityViewModel();
		viewData.id = httpData.id;

		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.severity_type = httpData.severity_type;
		viewData.color_code = httpData.color_code;
		viewData.severity_status = httpData.severity_status;

		return viewData;
	}
}
