export interface ICommonFiltersV2 {
	page_no?: number;
	page_size?: number;
	sort_as?: string;
	sort_on?: string;
	search_in?: string;
	search_text?: string;
	field_set?: string;
	selected_id?: string;
	is_active?: number;
	enum_type?: string;
	module?: string;
  type?: string;
  parent_id?: number;
  date?: Partial<ICommonDateFilter>;
}

export interface ICommonORFiltersV2 extends ICommonFiltersV2 {
	id?: number;
	module?: string;
	type?: string;
	organization_uuid?: string;
	hospital_uuid?: string;
}

export interface IDentalFiltersV2 extends ICommonFiltersV2 {
	visit_uuid?: string;
	patient_uuid?: string;
  create_date?: {
    type?: string;
    date_from?: string;
    date_to?: string;
  };
  status?: number[];
}

export interface ICommonDateFilter {
	type?: string;
	date?: string;
	date_from?: string;
	date_to?: string;
}