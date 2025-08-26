import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IPharmacyItemFilter extends ICommonFiltersV2 {
	is_active?: number;
	id?: string;
	dosage_form?: number[];
	strength_unit?: number[];
	dispensing_unit?: number[];
	date_type?: IPharmacyItemDateTypeFilter;
	permission_control?: string;
	due?: string;
	had?: string;
	child?: string;
	sex?: string;
	pregnancy_and_lactation?: string;
	g6pd?: string;
	cost_price?: IPharmacyItemPriceRangeFilter;
	standard_price?: IPharmacyItemPriceRangeFilter;
	formulary_ids?: any[];
	drug_control_type_ids?: any[];
	drug_group_others?: IPharmacyItemDrugFilter;
}

export interface IPharmacyItemDateTypeFilter {
	type?: string;
	date?: string;
	date_from?: string;
	date_to?: string;
}

export interface IPharmacyItemPriceRangeFilter {
	min_price?: number;
	max_price?: number;
}

export interface IPharmacyItemDrugFilter {
	category_ids?: any[];
	sub_category_ids?: any[];
	drug_family_ids?: any[];
	drug_type_ids?: any[];
}

export interface IPharmacyAuthorizedUserFilter extends ICommonFiltersV2 {
	staff_uuid?: string;
	staff_type?: string;
	staff_name?: string;
	medical_license?: string;
	department?: string;
	specialty?: string;
	permission_control_id?: number;
}
