import { formatLocalDateTime } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ILabBloodReserved } from "../interfaces/http/ILabBloodReserved";
import { getFullName } from "@shared/functions/translation.functions";
import { LabBloodStockViewModel } from "./lab-blood-stock.view";

export class LabBloodReservedViewModel extends ConcurrencyRequestV2 {
	patient_uuid: string;
	patient_id: string;
	patient_name: string;
	patient_first_name: string;
	patient_last_name: string;
	patient_middle_name: string;
	visit_uuid: string;
	department_id: string;
	reserved_status: string;
	reserved_note: string;
	reserved_date: string;
	transfusion_date: string;
	blood_stock: LabBloodStockViewModel;

	static mapFromHttpModel(httpData: ILabBloodReserved): LabBloodReservedViewModel {
		const viewData = new LabBloodReservedViewModel();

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

		viewData.patient_uuid = httpData.patient_uuid;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_name = getFullName(
			null,
			httpData.patient_first_name,
			httpData.patient_middle_name,
			httpData.patient_last_name
		);
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.department_id = httpData.department_id;
		viewData.reserved_status = httpData.reserved_status;
		viewData.reserved_note = httpData.reserved_note;
		viewData.reserved_date = httpData.reserved_date;
		viewData.transfusion_date = httpData.transfusion_date;
		viewData.blood_stock = LabBloodStockViewModel.mapFromHttpModel(httpData?.blood_stock);

		return viewData;
	}
}
