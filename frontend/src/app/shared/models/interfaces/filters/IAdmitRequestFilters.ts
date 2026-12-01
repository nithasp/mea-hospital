import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IAdmitRequestFilters extends ICommonFiltersV2 {
	is_active?: number;
	id?: string;
	admit_type?: Array<number>;
	admit_status?: Array<number>;
	severity_status?: Array<number>;
	ward_ids?: Array<number>;
	preferred_ward_ids?: Array<number>;
	station_uuid?: string;
}
