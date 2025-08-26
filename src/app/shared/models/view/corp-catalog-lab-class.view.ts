import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpCatalogLabClass } from "../interfaces/http/ICorpCatalogLabClass";

export class CorpCatalogLabClassViewModel extends ConcurrencyRequestV2 {
	lab_class_id: string;
	lab_class_name: string;
	lab_class_description: string;
	module: string;
	type: string;
	connect_to_lis: boolean;

	static mapFromHttpModel(httpData: ICorpCatalogLabClass): CorpCatalogLabClassViewModel {
		const viewData = new CorpCatalogLabClassViewModel();
		viewData.id = httpData.id;
		viewData.lab_class_id = httpData.lab_class_id;
		viewData.lab_class_name = httpData.lab_class_name;
		viewData.lab_class_description = httpData.lab_class_description;
		viewData.connect_to_lis = httpData?.connect_to_lis == "Y";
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
