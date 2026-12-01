import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpCatalogDrugFamily } from "../interfaces/http/ICorpCatalogDrugFamily";

export class CorpCatalogDrugFamilyViewModel extends ConcurrencyRequestV2 {
	drug_family_name: string;
	drug_family_description: string;
	static mapFromHttpModel(httpData: ICorpCatalogDrugFamily): CorpCatalogDrugFamilyViewModel {
		const viewData = new CorpCatalogDrugFamilyViewModel();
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
		viewData.drug_family_name = httpData.drug_family_name;
		viewData.drug_family_description = httpData.drug_family_description;

		return viewData;
	}
}
