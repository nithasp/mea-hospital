import { FormGroup } from "@angular/forms";
import { IBillingItemForm } from "@shared/models/forms/opd-billing-prepare-bill.form";

export interface PendingOrdersDialogInput {
	pendingOrders: Array<FormGroup<IBillingItemForm>["value"]>;
}
