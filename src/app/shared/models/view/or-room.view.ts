import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IOrRoom } from "../interfaces/http/IOrRoom";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class OrRoomViewModel extends ConcurrencyRequestV2 {
  room_name: string;
  room_id: string;
  hospital_uuid: string;
  organization_uuid: string;

	static mapFromHttpModel(httpData: IOrRoom): OrRoomViewModel {
		const viewData = new OrRoomViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.room_name = httpData.room_name;
    viewData.room_id = httpData.room_id;
    viewData.hospital_uuid = httpData.hospital_uuid;
    viewData.organization_uuid = httpData.organization_uuid;

		return viewData;
	}
}
