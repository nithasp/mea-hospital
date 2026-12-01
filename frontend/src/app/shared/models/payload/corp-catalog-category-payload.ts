import { CorpCatalogCategoryFormModel, CorpCatalogSubCategoryFormModel } from "../forms/corp-catalog-category.form";

export class CorpCatalogCategoryPayload {
	id?: number;
	category_item_id: string;
	category_name: string;
	module: string;
	type: string;
	is_active: number;
	sub_category_list: CorpCatalogSubCategoryPayload[];

	static mapFromFormModel(formData: CorpCatalogCategoryFormModel): CorpCatalogCategoryPayload {
		const payload = new CorpCatalogCategoryPayload();
		payload.id = formData.id;
		payload.category_item_id = formData.category_item_id;
		payload.category_name = formData.category_name;
		payload.module = formData.module;
		payload.type = formData.type;
		payload.is_active = !!formData.is_active ? 1 : 0;
		payload.sub_category_list = formData.sub_category_list.map(row => {
			row.is_active = !!row.is_active ? 1 : 0;

			if (!row.id) delete row.id;

			return row;
		});

		if (!payload.id) delete payload.id;

		return payload;
	}
}

export class CorpCatalogSubCategoryPayload {
	id?: number;
	category_name: string;
	category_description: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromFormModel(formData: CorpCatalogSubCategoryFormModel): CorpCatalogSubCategoryPayload {
		const payload = new CorpCatalogSubCategoryPayload();
		payload.id = formData.id;
		payload.category_name = formData.category_name;
		payload.category_description = formData.category_description;
		payload.module = formData.module;
		payload.type = formData.type;
		payload.is_active = !!formData.is_active ? 1 : 0;

		if (!payload.id) delete payload.id;

		return payload;
	}
}
