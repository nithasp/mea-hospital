import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IRadiologyItemFilter extends ICommonFiltersV2 {
	is_active?: number;
	id?: string;
	modality?: string;
}
