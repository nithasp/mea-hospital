import { ICorpCatalogCategory, ICorpCatalogSubCategory } from "../interfaces/http/ICorpCatalogCategory";

export class CorpCatalogCategoryViewModel {
	id: number;
	category_item_id: string;
	category_name: string;
	type: string;
	module: string;
	sub_category_list: ICorpCatalogSubCategory[];
	is_active: number;
	created_at: string;
	created_by: string;
	created_by_name: string;
	updated_at?: string;
	updated_by?: string;
	updated_by_name?: string;

	static mapFromHttpModel(httpData: ICorpCatalogCategory): CorpCatalogCategoryViewModel {
		const viewData = new CorpCatalogCategoryViewModel();
		viewData.id = httpData.id;
		viewData.category_item_id = httpData.category_item_id;
		viewData.category_name = httpData.category_name;
		viewData.type = httpData.type;
		viewData.module = httpData.module;
		viewData.sub_category_list = httpData.sub_category_list;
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

export class CorpCatalogSubCategoryViewModel {
	id: number;
	category_name: string;
	category_description: string;
	type: string;
	module: string;
	is_active: number;
	created_at: string;
	created_by: string;
	created_by_name: string;
	updated_at?: string;
	updated_by?: string;
	updated_by_name?: string;

	static mapFromHttpModel(httpData: ICorpCatalogSubCategory): CorpCatalogSubCategoryViewModel {
		const viewData = new CorpCatalogSubCategoryViewModel();
		viewData.id = httpData.id;
		viewData.category_name = httpData.category_name;
		viewData.category_description = httpData.category_description;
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
