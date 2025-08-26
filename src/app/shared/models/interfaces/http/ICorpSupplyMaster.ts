export interface Category {
	category_name: string;
	sub_categories: SubCategory[];
	is_active: boolean;
}

export interface SubCategory {
	sub_category_name: string;
	description: string | null;
	is_sub_active: boolean;
}

export interface CategoryList {
	categories: Category[];
}
