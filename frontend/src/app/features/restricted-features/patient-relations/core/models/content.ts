/* eslint-disable prettier/prettier */
export interface CategoryResponse {
	status: {
		code: number;
		header: string;
		description: string;
	};
	data: Category[];
}

export interface Status {
	code: number;
	header: string;
	description: string;
}

export interface Category {
	id: string;
	title: string;
	description?: string;
	is_active: boolean;
	priority: number;
	color: number;
	color_rgba?: string;
	created_at: string;
	updated_at: string;
	number_of_contents: number;
}

export interface ContentItem {
	id?: string;
	title?: string;
	content?: string;
	status?: string;
	priority?: number;
	start_publish_date?: string | null;
	end_publish_date?: string | null;
	created_at?: string;
	updated_at?: string;
	category?: Category;
	category_id?: string;
	image_id?: string;
	query?: string;
}

export interface ContentResponse {
	items: ContentItem[];
	pagination: {
		total_items: number;
	};
}
