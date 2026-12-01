import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface INutritionItemFilter extends ICommonFiltersV2 {
	is_active?: number;
	id?: string;
	date_type?: INutritionItemDateTypeFilter;
	permission_control?: string;
  category?: number;
  sub_category?: number;
}

export interface INutritionItemDateTypeFilter {
	type?: string;
	date?: string;
	date_from?: string;
	date_to?: string;
}
