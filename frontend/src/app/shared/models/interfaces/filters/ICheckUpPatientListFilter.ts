import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IRangeFilter {
	value_from: string;
	value_to: string;
}

export interface ICheckUpPatientListFilter extends ICommonFiltersV2 {
	status?: string;
	department_codes?: string[];
	project_ids?: number[];
	medical_package_ids?: number[];
	age?: IRangeFilter;
	c_level?: IRangeFilter;
	check_in_status?: number[];
	sex?: number[];
}

export interface ICheckUpCheckInFilter {
	mso_id_ulid: string;
	pre_visit_no_list: string[];
	organization_id_ulid?: string;
	dep_id_ulid?: string;
	treating_nurse_station_id_ulid?: string;
}
