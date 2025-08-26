import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IPayorInvoice } from "../interfaces/http/IPayorInvoice";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class PayorInvoiceViewModel extends ConcurrencyRequestV2 {
	invoice_date_time: string;
	invoice_number: string;
	patient_id: string;
	patient_name: string;
	visit_id: string;
	payor_type: string;
	payor_plan_id: number;
	payor_plan_name: string;
	bill_id: number;
	amount: string;
	cashier_uuid: string;
	cashier_name: string;
	patient_uuid: string;
	visit_uuid: string;
	admission_id: string;
	admission_ref: string;
	admission_no: number;

	static mapFromHttpModel(httpData: IPayorInvoice): PayorInvoiceViewModel {
		const viewData = new PayorInvoiceViewModel();

		viewData.invoice_date_time = formatLocalDateTime(httpData.invoice_date_time, "DD-MM-YYYY HH:mm");
		viewData.invoice_number = httpData.invoice_number;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_name = httpData.patient_name;
		viewData.visit_id = httpData.visit_id;
		viewData.payor_type = httpData.payor_type;
		viewData.payor_plan_id = httpData.payor_plan_id;
		viewData.payor_plan_name = httpData.payor_plan_name;
		viewData.bill_id = httpData.bill_id;
		viewData.amount = httpData.amount;
		viewData.cashier_uuid = httpData.cashier_uuid;
		viewData.cashier_name = httpData.cashier_name;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.admission_id = httpData.admission_id;
		viewData.admission_ref = httpData.admission_ref;
		viewData.admission_no = httpData.admission_no;

		return viewData;
	}
}
