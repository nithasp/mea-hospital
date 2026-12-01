import { FormControl } from "@angular/forms";
import { getCurrentLocalDateTime } from "@shared/functions";

export interface IBillingInvoiceManagementCustomReceiptForm {
	receiptNo: FormControl<string | null>;
	receiptDate: FormControl<string | null>;
	receivedFrom: FormControl<string | null>;
	address: FormControl<string | null>;
	description: FormControl<string | null>;
	totalAmount: FormControl<number | null>;
}

export class BillingInvoiceManagementCustomReceiptForm implements IBillingInvoiceManagementCustomReceiptForm {
	receiptNo: FormControl<string | null> = new FormControl("No will be generated on Save.");
	receiptDate: FormControl<string | null> = new FormControl("No will be generated on Save.");
	receivedFrom: FormControl<string | null> = new FormControl("test");
	address: FormControl<string | null> = new FormControl("test");
	description: FormControl<string | null> = new FormControl("test");
	totalAmount: FormControl<number | null> = new FormControl(500);

	static mapFromViewModel(viewData: any): IBillingInvoiceManagementCustomReceiptForm {
		const formData: IBillingInvoiceManagementCustomReceiptForm = new BillingInvoiceManagementCustomReceiptForm();

		return formData;
	}
}
