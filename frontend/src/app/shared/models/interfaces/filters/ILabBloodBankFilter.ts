import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface ILabBloodBankFilter extends ICommonFiltersV2 {
	is_active?: number;
	id?: string;
	collected_date?: IDateTypeFilter;
	expired_date?: IDateTypeFilter;
	reserved_date?: IDateTypeFilter;
	transfusion_date?: IDateTypeFilter;
	dispatched_date?: IDateTypeFilter;
	bag_types?: Array<number>;
	blood_groups?: Array<number>;
	blood_rh_factors?: Array<number>;
	stock_status_list?: Array<string>;
	reserved_status_list?: Array<string>;
	dispatched_status_list?: Array<string>;
  or_request_status?: Array<string>;
}

export interface IDateTypeFilter {
	type?: string;
	date?: string;
	date_from?: string;
	date_to?: string;
}
