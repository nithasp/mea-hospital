import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IIPDPatientListFilters extends ICommonFiltersV2 {
	hospital_uuid?: string;
	date_range?: {
		type: string,
		date?: string,
		date_from?: string
		date_to?: string
	}
	doctor_uuid?: string | null;
	station_uuid?: string | null;
	admit_status?: string[];
	ward_ids?: number[];
	payer_types?: string[];

	current_visit_status?: number[];
	nurse_visit_status?: number[];
	doctor_visit_status?: number[];
}
