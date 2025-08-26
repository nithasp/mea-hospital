import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IBedFilters extends ICommonFiltersV2 {
	is_active?: number;
	id?: string;
	ward_id?: number;
	hospital_uuid?: string;
	room_type_list?: number[];
  patient_id?: string;
  patient_name?: string;
  status?: number[];
  room_types? : number[];
  ward_ids?: number[];
}
