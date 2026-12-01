export interface IBillingInvoiceManagementFilter {
	page_no: number;
	page_size: number;
	search_in?: string;
	search_text?: string;
	company_id?: Array<number>;
	invoice_date?: {
		type: "exact" | "range";
		date?: string;
		date_from?: string;
		date_to?: string;
	};
	plan_id?: Array<number>;
}
