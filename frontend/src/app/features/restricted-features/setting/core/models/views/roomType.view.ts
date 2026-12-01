import { formatLocalDateTime } from "@shared/functions";
import { IRoomType } from "../../interfaces/http/IRoomType";
import { ConcurrencyRequestV2 } from "@shared/models/computed-classes/concurrencyV2";

export class RoomTypeViewModal extends ConcurrencyRequestV2{
  room_type: string;
  hospital_uuid: string;
  hospital_name: string;
  department_uuid: string;
  department_name: string;

	static mapFromHttpModel(httpData: IRoomType): RoomTypeViewModal {
		const viewData = new RoomTypeViewModal();
		viewData.id = httpData?.id;
		viewData.is_active = httpData?.is_active;
    // viewData.created_at = httpData.created_at;
    // viewData.created_by = httpData.created_by;
    viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";;
    // viewData.updated_by = httpData.updated_by;
    // viewData.deleted_at = httpData.deleted_at;
    // viewData.deleted_by = httpData.deleted_by;
    // viewData.created_by_name = httpData.created_by_name;
    viewData.updated_by_name = httpData?.updated_by_name ?? "";
    // viewData.deleted_by_name = httpData.deleted_by_name;
    viewData.room_type = httpData?.room_type;
    viewData.hospital_uuid = httpData?.hospital_uuid;
    viewData.hospital_name = httpData?.hospital_name;
    viewData.department_uuid = httpData?.department_uuid;
    viewData.department_name = httpData?.department_name;
		return viewData;
	}
}
