import { ICorpCatalogUnit } from "../interfaces/http/ICorpCatalogUnit";

export class CorpCatalogUnitViewModel {
	id: number;
	unit_english: string;
	unit_local: string;
	type: string;
	module: string;
	is_active: number;
	created_at: string;
	created_by: string;
	created_by_name: string;
	updated_at?: string;
	updated_by?: string;
	updated_by_name?: string;

	static mapFromHttpModel(httpData: ICorpCatalogUnit): CorpCatalogUnitViewModel {
		const viewData = new CorpCatalogUnitViewModel();
		viewData.id = httpData.id;
		viewData.unit_english = httpData.unit_english;
		viewData.unit_local = httpData.unit_local;
		viewData.type = httpData.type;
		viewData.module = httpData.module;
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
