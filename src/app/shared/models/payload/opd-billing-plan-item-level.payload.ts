import { FormGroup } from "@angular/forms";
import { IBillingItemForm } from "../forms/opd-billing-prepare-bill.form";

export class OpdBillingPlanItemLevelPayload {
	item_id: number;
	item_type: string;
	qty: number;
	self_pay: number;
	plan: number;
	total_amount: number;
	total_billable_amount: number;
  item_name: string;

	static mapFromFormModel(
		formData: FormGroup<IBillingItemForm>["value"],
		totalBillableAmount: number
	): OpdBillingPlanItemLevelPayload {
		const viewData: OpdBillingPlanItemLevelPayload = new OpdBillingPlanItemLevelPayload();

		viewData.item_id = formData.itemId!;
		viewData.item_type = formData.itemType!;
		viewData.qty = formData.qty!;
		viewData.self_pay = formData.planId ? 0 : 1;
		viewData.plan = formData.planId ? formData.planId : 0;
		viewData.total_amount = formData.metaData?.total!;
		viewData.total_billable_amount = totalBillableAmount;
		viewData.item_name = formData.name!;


		return viewData;
	}
}
