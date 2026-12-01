import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IVitalSignFilters extends ICommonFiltersV2 {
  admission_id?: number;
}

export interface IVitalSignComparisionFilter extends ICommonFiltersV2 {
	startDate?: string;
	endDate?: string;
	vitalSignType: string;
}
