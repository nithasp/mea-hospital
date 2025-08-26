import { formatLocalDateTime } from "@shared/functions";
import { IWardSetupInPatient } from "../interfaces/http/IWardSetupInPatient";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { RoomTypeViewModal } from "src/app/features/restricted-features/setting/core/models/views/roomType.view";
import { IRoomType } from "../interfaces/http/IRoomType";

export interface IWardSetupInPatientRoomViewModel extends ConcurrencyRequestV2 {
	roomNo: string | undefined | null;
	roomType: {id: number, value: string}[];
	wardId: number | undefined | null;
	wardName: string | undefined | null;
	hospital: string | undefined | null;
  hospitalUuid: string | undefined | null;
	building: string | undefined | null;
	buildingUuid: string | undefined | null;
	floor: string | undefined | null;
	floorUuid: string | undefined | null;
	department: string | undefined | null;
	departmentUuid: string | undefined | null;
	nurseStation: string | undefined | null;
	nurseStationUuid: string | undefined | null;
  bedCapacity: number | undefined | null;
  note: string | undefined | null;
}

export class WardSetupInPatientRoomViewModel implements IWardSetupInPatientRoomViewModel {
	id: number;
	roomNo: string | undefined | null;
  selectedRoomType: string | null;
  roomType: {id: number, value: string}[];
	wardId: number | undefined | null;
	wardName: string | undefined | null;
	hospital: string | undefined | null;
  hospitalUuid: string | undefined | null;
	building: string | undefined | null;
	buildingUuid: string | undefined | null;
	floor: string | undefined | null;
	floorUuid: string | undefined | null;
	department: string | undefined | null;
	departmentUuid: string | undefined | null;
	nurseStation: string | undefined | null;
	nurseStationUuid: string | undefined | null;
  bedCapacity: number | null | undefined;
  note: string | null | undefined;
	is_active: number;
	reason?: string[] | undefined;
	status?: string | undefined;
	created_at?: string | undefined;
	created_by?: string | undefined;
	created_by_name?: string | undefined;
	updated_at?: string | undefined;
	updated_by?: string | undefined;
	updated_by_name?: string | undefined;
	deleted_at?: string | undefined;
	deleted_by?: string | undefined;
	deleted_by_name?: string | undefined;

	static mapFromHttpModel(httpData: IWardSetupInPatient): IWardSetupInPatientRoomViewModel {
		const viewData = new WardSetupInPatientRoomViewModel();

		viewData.id = httpData.id!;
		viewData.roomNo = httpData.room_number;
		viewData.wardId = httpData.ward?.id;
		viewData.wardName = httpData.ward?.ward_name;
		viewData.hospital = httpData.ward?.hospital_name;
		viewData.hospitalUuid = httpData.ward?.hospital_uuid;
		viewData.building = httpData.ward?.building_name;
		viewData.buildingUuid = httpData.ward?.building_uuid;
		viewData.floor = httpData.ward?.floor_name;
		viewData.floorUuid = httpData.ward?.floor_uuid;
		viewData.department = httpData.ward?.department_name;
		viewData.departmentUuid = httpData.ward?.department_uuid;
		viewData.nurseStation = httpData.ward?.station_name;
		viewData.nurseStationUuid = httpData.ward?.station_uuid;
		viewData.bedCapacity = httpData.bed_capacity;
		viewData.note = httpData.note;
		viewData.status = httpData.is_active ? "Active" : "Inactive";
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by ?? undefined;
		viewData.created_by_name = httpData.created_by_name ?? undefined;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by ?? undefined;
		viewData.updated_by_name = httpData.updated_by_name ?? undefined;
    if(httpData?.room_type){
      viewData.selectedRoomType = httpData?.room_type?.room_type;
    }
    else{
      viewData.selectedRoomType = null;
    }
    
  
		return viewData;
	}
}
