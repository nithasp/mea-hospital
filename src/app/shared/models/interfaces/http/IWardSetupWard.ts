import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { ICommonFiltersV2 } from "../base/IFiltersV2";
import { IRoomType } from "./IRoomType";

export interface IWardSetupWard extends IConcurrencyRequestV2 {
	ward_id?: string;
	ward_name: string;
	hospital_uuid: string;
	hospital_name: string;
	building_uuid: string;
	building_name: string;
	floor_uuid: string;
	floor_name: string;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	note: string;
	pharmacy_outlet: number;
	lab_outlet: number;
	radiology_outlet: number;
	is_active: number;
	room_type_list?: IRoomType[];
}

export interface IWardFilters extends ICommonFiltersV2 {
	field_set?: string;
	hospital_uuid?: string;
	department_uuid?: string;
	station_uuid?: string;
	ward_id?: number;
	room_type_list?: any[];
  room_types?: number[];
  ward_ids?: number[];
}
