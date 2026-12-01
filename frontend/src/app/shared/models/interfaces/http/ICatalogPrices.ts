export interface IMeal {
	id: string;
	title: string;
	price: string;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;
	meal_category: IMealCategory;
}

export interface IMealCategory {
	id: number;
	title: string;
	sub_title: string;
	is_active: number;
	created_at: string;
	updated_at: string;
}

export interface IRediology {
	id: string;
	title: string;
	price: string;
	investigate_type: string;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;
}

export interface IServe {
	id: string;
	title: string;
	price: string;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;
	serve_category: IServeCategory;
}

export interface IServeCategory {
	id: number;
	title: string;
	sub_title: string;
	is_active: number;
	created_at: string;
	updated_at: string;
}

export interface ILab {
	id: string;
	title: string;
	price: string;
	specimen_type: string;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;
}

export interface IPharmacy {
	id: string;
	title: string;
	price: string;
	dispensing_unit: string;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;
	pharmacy_category: IPharmacyCategory;
}

export interface IPharmacyCategory {
	id: number;
	title: string;
	sub_title: string;
	is_active: number;
	created_at: string;
	updated_at: string;
}

export interface IMedical {
	id: string;
	title: string;
	price: string;
	start_date: string;
	end_date: string;
	status: string;
	created_at: string;
	updated_at: string;
}

export interface MetaPagination {
	totalItems: number;
	itemCount: number;
	itemsPerPage: number;
	totalPages: number;
	currentPage: number;
}

export interface CatalogResponse<T> {
	items: T;
	meta: MetaPagination;
}
