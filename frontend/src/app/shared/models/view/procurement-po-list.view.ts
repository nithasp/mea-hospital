import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IProcurementPOList } from "../interfaces/http/IProcurementPOList";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class ProcurementPOListViewModel extends ConcurrencyRequestV2 {

  priority: string;
  purchase_order_no: string;
  purchase_order_type: string;
  purchase_request_no: Array<string>;
  vendor: string;
  purchase_order_date: string;
  expect_date: string;
  arrive_date: string;
  receive_no: string;
  receive_date: string;
  budget_type: string;
  payment_type: Array<string>;
  total_amount: string;
  po_status: string;
  po_note: string;

	static mapFromHttpModel(httpData: IProcurementPOList): ProcurementPOListViewModel {
		const viewData = new ProcurementPOListViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.priority = httpData.priority;
    viewData.purchase_order_no = httpData.purchase_order_no;
    viewData.purchase_order_type = httpData.purchase_order_type;
    viewData.purchase_request_no = httpData.purchase_request_no ?? [];
    viewData.vendor = httpData.vendor;
    viewData.purchase_order_date = httpData.purchase_order_date;
    viewData.expect_date = httpData.expect_date;
    viewData.arrive_date = httpData.arrive_date;
    viewData.receive_no = httpData.receive_no;
    viewData.receive_date = httpData.receive_date;
    viewData.budget_type = httpData.budget_type;
    viewData.payment_type = httpData.payment_type ?? [];
    viewData.total_amount = httpData.total_amount;
    viewData.po_status = httpData.po_status;
    viewData.po_note = httpData.po_note;

		return viewData;
	}
}
