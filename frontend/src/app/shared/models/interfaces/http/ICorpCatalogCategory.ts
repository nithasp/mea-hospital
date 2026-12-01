import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogSubCategory extends IConcurrencyRequestV2 {
	category_name: string;
	category_description: string;
	type: string;
	module: string;
}

export interface ICorpCatalogCategory extends IConcurrencyRequestV2 {
	category_item_id: string;
	category_name: string;
	type: string;
	module: string;
	sub_category_list: ICorpCatalogSubCategory[];
}
