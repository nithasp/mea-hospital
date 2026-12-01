import { formatLocalDateTime } from "@shared/functions";
import { IBillingInvoiceManagement } from "../interfaces/http/IBillingInvoiceManagement";

export class BillingInvoiceManagementViewModel {
	invoice_id: number;
	invoice_number: string;
	invoice_date: string;
	patient_id: string;
	patient_name: string;
	patient_name_local: string;
	company_name: string | null;
	company_name_local: string | null;
	plan_name: string;
	plan_name_local: string;
	invoice_amount: number;
	payment_by: string | null;
	receipt_date: string | null;
	bad_dept_reason: string | null;
	merged_invoice: BillingInvoiceManagementViewModel[];
	vn_an: string | null;

	static mapFromHttpModel(httpData: IBillingInvoiceManagement): BillingInvoiceManagementViewModel {
		const viewData: BillingInvoiceManagementViewModel = new BillingInvoiceManagementViewModel();

		viewData.invoice_id = Number(httpData.id);
		viewData.invoice_number = httpData.invoice_number;
		viewData.invoice_date = formatLocalDateTime(httpData.invoice_date, "DD-MM-YYYY");
		viewData.patient_id = httpData.patient_id;
		viewData.patient_name = httpData.visit_ulid?.patient_details?.person_detail?.full_name ?? "";
		viewData.patient_name_local =
			httpData.visit_ulid?.patient_details?.person_detail?.translation_detail?.full_name ?? "";
		viewData.company_name = httpData.company_id?.company_name;
		viewData.company_name_local = httpData.company_id?.company_name_local;
		viewData.plan_name = httpData.plan_id.plan_name;
		viewData.plan_name_local = httpData.plan_id.plan_name_local ?? httpData.plan_id.plan_name;
		viewData.invoice_amount = httpData.invoice_amount;
		viewData.payment_by = httpData.payment_by;
		viewData.receipt_date = httpData.receipt_date ? formatLocalDateTime(httpData.receipt_date, "DD-MM-YYYY") : "";
		viewData.bad_dept_reason = httpData.bad_dept_reason;
		viewData.merged_invoice = [];
		viewData.vn_an = httpData.vn_an;

		return viewData;
	}
}
