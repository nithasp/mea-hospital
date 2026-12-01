import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ILabBloodDispatched } from "../interfaces/http/ILabBloodDispatched";
import { LabBloodReservedViewModel } from "./lab-blood-reserved.view";

export class LabBloodDispatchedViewModel extends ConcurrencyRequestV2 {
	dispatched_status: string;
	dispatched_note: string;
	return_note: string;
	dispatched_date: string;
	return_date_time: string;
	collected_date: string;
	collector_uuid: string;
	collector_staff_id: string;
	collector_full_name: string;
	dispatcher_uuid: string;
	dispatcher_staff_id: string;
	dispatcher_full_name: string;
	blood_reserved: LabBloodReservedViewModel;

	static mapFromHttpModel(httpData: ILabBloodDispatched): LabBloodDispatchedViewModel {
		const viewData = new LabBloodDispatchedViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.deleted_at = httpData?.deleted_at ? formatLocalDateTime(httpData?.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deleted_by = httpData.deleted_by;
		viewData.deleted_by_name = httpData.deleted_by_name;

		viewData.dispatched_status = httpData.dispatched_status;
		viewData.dispatched_note = httpData.dispatched_note;
		viewData.return_note = httpData.return_note;
		viewData.dispatched_date = httpData.dispatched_date;
		viewData.return_date_time = httpData.return_date_time;
		viewData.collected_date = httpData.collected_date;
		viewData.collector_uuid = httpData.collector_uuid;
		viewData.collector_staff_id = httpData.collector_staff_id;
		viewData.collector_full_name = httpData.collector_full_name;
		viewData.dispatcher_uuid = httpData.dispatcher_uuid;
		viewData.dispatcher_staff_id = httpData.dispatcher_staff_id;
		viewData.dispatcher_full_name = httpData.dispatcher_full_name;
		viewData.blood_reserved = LabBloodReservedViewModel.mapFromHttpModel(httpData?.blood_reserved);

		return viewData;
	}
}
