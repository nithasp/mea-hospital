import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpCatalogDosageForm } from "../interfaces/http/ICorpCatalogDosageForm";

export class CorpCatalogDosageFormViewModel extends ConcurrencyRequestV2 {
	form_name: string;
	form_name_local: string;

	static mapFromHttpModel(httpData: ICorpCatalogDosageForm): CorpCatalogDosageFormViewModel {
		const viewData = new CorpCatalogDosageFormViewModel();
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

		viewData.form_name = httpData.form_name;
		viewData.form_name_local = httpData.form_name_local;
		return viewData;
	}
}
