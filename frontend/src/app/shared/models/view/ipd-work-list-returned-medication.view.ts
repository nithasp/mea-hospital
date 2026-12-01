import { formatLocalDateTime } from "@shared/functions";
import { IConcurrencyRequestV2CamelCase } from "../interfaces/base/IConcurrencyV2CamelCase";
import { IIpdWorkListReturnedMedication } from "../interfaces/http/IIpdWorkListReturnedMedication";

export interface IIpdWorkListReturnedMedicationView extends IConcurrencyRequestV2CamelCase {
	returnedMedicinesId: number | null;
	orderItemId: number | null;
	orderDate: string | null;
	drugItemId: string | null;
	itemName: string | null;
	dispensed: number | null;
	returned: number | null;
	batchNo: string | null;
	outlet: string | null;
	unit: string | null;
	orderType: string | null;
	returnNotes: string | null;
	returnedBy: string | null;
	returnedStatus: string | null;
	returnedDate: string | null;
}

export class IpdWorkListReturnedMedicationViewModel implements IIpdWorkListReturnedMedicationView {
	returnedMedicinesId: number | null;
	orderItemId: number | null;
	orderDate: string | null;
	drugItemId: string | null;
	itemName: string | null;
	dispensed: number | null;
	returned: number | null;
	batchNo: any | null;
	outlet: any | null;
	unit: string | null;
	orderType: string | null;
	returnNotes: string | null;
	returnedBy: string | null;
	returnedStatus: string | null;
	returnedDate: string | null;
	id: number;
	isActive: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	createdAt: string | null;
	createdBy: string | null;
	createdByName: string | null;
	updatedAt: string | null;
	updatedBy: string | null;
	updatedByName: string | null;
	deletedAt: string | null;
	deletedBy: string | null;
	deletedByName: string | null;

	static mapFromHttpModel(httpData: IIpdWorkListReturnedMedication): IIpdWorkListReturnedMedicationView {
		const viewData: IIpdWorkListReturnedMedicationView = new IpdWorkListReturnedMedicationViewModel();

		viewData.id = httpData.id;
		viewData.isActive = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.createdAt = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.createdBy = httpData.created_by;
		viewData.createdByName = httpData.created_by_name;
		viewData.updatedAt = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updatedBy = httpData.updated_by ?? null;
		viewData.updatedByName = httpData.updated_by_name ?? null;
		viewData.deletedAt = httpData.deleted_at ? formatLocalDateTime(httpData.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deletedBy = httpData.deleted_by ?? null;
		viewData.deletedByName = httpData.deleted_by_name ?? null;

		viewData.returnedMedicinesId = httpData.returned_medicines_id;
		viewData.orderItemId = httpData.order_item_id;
		viewData.orderDate = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY") : "";
		viewData.drugItemId = httpData.drug_item_id;
		viewData.itemName = httpData.item_name;
		viewData.dispensed = httpData.current_dispensed;
		viewData.returned = httpData.returned;
		viewData.batchNo = httpData.batch_no;
		viewData.outlet = httpData.outlet;
		viewData.unit = httpData.unit;
		viewData.orderType = httpData.order_type;
		viewData.returnNotes = httpData.return_notes;
		viewData.returnedBy = httpData.updated_by_name ?? null;
		viewData.returnedStatus = httpData.returned_status;
		viewData.returnedDate = httpData.returned_date ? formatLocalDateTime(httpData.returned_date, "DD-MM-YYYY") : "";

		return viewData;
	}
}
