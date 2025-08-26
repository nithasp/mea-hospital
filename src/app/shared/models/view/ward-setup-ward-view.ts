import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IWardSetupWard } from "../interfaces/http/IWardSetupWard";

export class WardSetupWardViewModel extends ConcurrencyRequestV2 {
	ward_id?: any;
	ward_name: string;
	hospital_name: string;
	hospital_uuid: string;
	building_name: string;
	building_uuid: string;
	floor_name: string;
	floor_uuid: string;
	department_name: string;
	department_uuid: string;
	station_name: string;
	station_uuid: string;
	note: string;
	pharmacy_outlet: number;
	lab_outlet: number;
	radiology_outlet: number;
	room_type_list?: any[];

	static mapFromHttpModel(httpData: IWardSetupWard): WardSetupWardViewModel {
		const viewData = new WardSetupWardViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.ward_id = httpData.id;
		viewData.ward_name = httpData.ward_name;
		viewData.hospital_name = httpData.hospital_name;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.building_name = httpData.building_name;
		viewData.building_uuid = httpData.building_uuid;
		viewData.floor_name = httpData.floor_name;
		viewData.floor_uuid = httpData.floor_uuid;
		viewData.department_name = httpData.department_name;
		viewData.department_uuid = httpData.department_uuid;
		viewData.station_name = httpData.station_name;
		viewData.station_uuid = httpData.station_uuid;
		viewData.note = httpData.note;
		viewData.pharmacy_outlet = httpData.pharmacy_outlet;
		viewData.lab_outlet = httpData.lab_outlet;
		viewData.radiology_outlet = httpData.radiology_outlet;

		if (Array.isArray(httpData.room_type_list)) {
			viewData.room_type_list = httpData.room_type_list.map(room => ({
				value: room.room_type,
				id: room.id.toString()
			}));
		} else {
			viewData.room_type_list = [];
		}
		return viewData;
	}
}
