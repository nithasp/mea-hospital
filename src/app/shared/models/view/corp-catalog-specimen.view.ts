import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpCatalogSpecimen } from "../interfaces/http/ICorpCatalogSpecimen";

export class CorpCatalogSpecimenViewModel extends ConcurrencyRequestV2 {
	specimen_id: string;
	specimen_detail: string;
	module: string;
	type: string;

	static mapFromHttpModel(httpData: ICorpCatalogSpecimen): CorpCatalogSpecimenViewModel {
		const viewData = new CorpCatalogSpecimenViewModel();
		viewData.id = httpData.id;
		viewData.specimen_id = httpData.specimen_id;
		viewData.specimen_detail = httpData.specimen_detail;
		viewData.module = httpData.module;
		viewData.type = httpData.type;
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
