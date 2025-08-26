import { FormGroup } from "@angular/forms";
import { ItemFormModel, PoFormModel, ProcurementIncomingPrFormModel } from "../forms/procurement-incoming-pr.form";
import { formatDate } from "@shared/functions";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { VatTypeEnum } from "@shared/enums/vat-type.enum";
import {
	getDiscountPerBill,
	getNetTotal,
	getOriginalVat
} from "@shared/functions/procurement-incoming-pr-utility.function";

export class ProcurementPurchaseOrderPayload {
	id: number | null;
	pr_no: string | null;
	pr_type: number | null;
	receive_type_id: number | null;
	po_prefix_type: string;
	stock_id: number;
	budget_type: string;
	budget_sub_type: string;
	total_budget: string;
	purchase_type_id: number;
	po_type_id: number;
	// po_status_id: number;
	project_id: number;
	priority_id: number;
	vendor_id: number;
	expected_date: string;
	po_note: string;
	egp_no: string;
	egp_contact_no: string;
	approval_team_id: number;
	document_id: number | null;
	created_by: string;
	erp_po_no: string;
	cost_center: string;
	fine_rate_per_day: number;
	sub_total: number;
	discount: number;
	net_total: number;
	grand_total: number;
	vat_price: number;
	net_total_rec: number;
	grand_total_rec: number;
	vat_rec: number;
	purchase_request_reqs: number[];
	items_list: ItemsListPayload[];

	static mapFromFormModel(
		formData: FormGroup<ProcurementIncomingPrFormModel>["value"],
		formItemData: FormGroup<PoFormModel>["value"]
	): ProcurementPurchaseOrderPayload {
		const payload: ProcurementPurchaseOrderPayload = new ProcurementPurchaseOrderPayload();

		payload.id = formItemData.id ?? null;
		payload.pr_no = formData.meta_data?.pr_details?.at(0)?.pr_number ? null : formData.pr_no ?? null;
		payload.pr_type = formData.pr_type_id ?? null;
		payload.receive_type_id = formData.stock_id ?? null;
		payload.po_prefix_type = formItemData.po_prefix_name!;
		payload.stock_id = formData.stock_id!;
		payload.budget_type = formData.budget_type ?? "";
		payload.budget_sub_type = formData.budget_sub_type ?? "";
		payload.total_budget = formData.total_budget ?? "";
		payload.purchase_type_id = formData.purchase_type_id!;
		payload.po_type_id = formData.po_type_id!;
		// payload.po_status_id = 1116;
		payload.project_id = formData.project_id!;
		payload.priority_id = formData.priority_id!;
		payload.vendor_id = formItemData.vendor!;
		payload.expected_date = formatDate(formItemData.expect_date!, DATE_PAYLOAD_FORMAT);
		payload.po_note = formItemData.po_note ?? "";
		payload.egp_no = formItemData.egp_no ?? "";
		payload.egp_contact_no = formItemData.egp_contract_no ?? "";
		payload.approval_team_id = formItemData.approval_team?.id!;
		payload.document_id = formItemData.file_id ?? null;
		payload.created_by = formData.created_by_id!;
		payload.erp_po_no = formItemData.erp_po_no ?? "";
		payload.cost_center = formData.cost_center ?? "";
		payload.fine_rate_per_day = Number(formItemData.fine_rate_per_day ?? 0);
		payload.sub_total = Number(formItemData.sub_total ?? 0);
		payload.discount = Number(formItemData.discount_per_bills ?? 0);
		payload.net_total = Number(formItemData.net_total ?? 0);
		payload.grand_total = Number(formItemData.grand_total ?? 0);
		payload.vat_price = Number(formItemData.vat_amount ?? 0);
		payload.net_total_rec = Number(formItemData.net_total_reconciliation ?? 0);
		payload.grand_total_rec = Number(formItemData.grand_total_reconciliation ?? 0);
		payload.vat_rec = Number(formItemData.vat_reconciliation ?? 0);
		payload.purchase_request_reqs = formItemData.meta_data?.pr_details
			? formItemData.meta_data?.pr_details?.map(element => element.id)
			: formData.meta_data?.pr_details?.map(element => element.id) ?? [];

		const mergedItem = formItemData.items?.reduce((currentObj: any, value) => {
			const parentId = value.parent_form?.value.meta_data?.id ?? value.meta_data?.id!;

			if (currentObj[parentId]) {
				currentObj[parentId].free_items.push(value);
			} else {
				currentObj[parentId] = { ...value, free_items: [] };
			}
			return currentObj;
		}, {});

		payload.items_list = [];

		for (const [key, value] of Object.entries(mergedItem)) {
			payload.items_list.push(
				ItemsListPayload.mapFromFormModel(value as any, Number(formItemData.vat), !formItemData.id)
			);
		}

		return payload;
	}
}

export class ItemsListPayload {
	id: number | null;
	inventory_item_info_id: number;
	inventory_type_id: number;
	vendor_name: string;
	item_freshness: number;
	note: string;
	erp_group_id: string;
	gl_id: string;
	sku_qty: number;
	du_qty: number;
	sku_unit: number;
	du_unit: number;
	vat_type_id: number;
	vat_percentage: number;
	erp_pr_no: string;
	assert_no: string;
	part_no: string;
	du_unit_price: number;
	ref_price: number;
	sku_unit_price: number;
	sku_price: number;
	discount_rate: number;
	net_total: number;
	free_items: FreeItem[];

	static mapFromFormModel(
		formData: FormGroup<ItemFormModel>["value"],
		vatCharge: number,
		isNewPo: boolean
	): ItemsListPayload {
		const payload: ItemsListPayload = new ItemsListPayload();
		const vatType = (formData.meta_data?.vat_type?.name as any) ?? VatTypeEnum.NOT_INCLUDE;
		const subTotal = Number(formData.qty ?? 0) * (formData.meta_data?.inventory_item_supplier?.price_unit ?? 0);
		const discountPerBills = getDiscountPerBill(
			subTotal,
			vatCharge,
			formData.meta_data?.inventory_item_supplier?.discount_rate_per_bill_status
				? Number(formData.meta_data?.inventory_item_supplier?.discount_rate_per_bill ?? 0)
				: 0,
			vatType
		);
		const originalVatAmount = getOriginalVat(subTotal, vatCharge);
		const netTotal = getNetTotal(subTotal, discountPerBills, originalVatAmount, vatType);

		payload.id = formData.new_item ? null : isNewPo ? null : formData.id!;
		payload.inventory_item_info_id = Number(formData.item_id!);
		payload.inventory_type_id = Number(formData.meta_data?.inventory_type.id);
		payload.vendor_name = formData.meta_data?.vendor_name ?? "";
		payload.item_freshness = formData.item_freshness!;
		payload.note = formData.meta_data?.note ?? "";
		payload.erp_group_id = formData.meta_data?.inventory_item_info?.erp_item_group_id ?? "";
		payload.gl_id = formData.meta_data?.inventory_item_info?.gl_id ?? "";
		payload.sku_qty = Number(formData.qty ?? 0);
		payload.du_qty = Number(formData.qty ?? 0) * Number(formData.meta_data?.inventory_item_supplier?.sku_to_du ?? 0);
		payload.sku_unit = formData.meta_data?.inventory_item_supplier?.stock_keeping_unit?.id!;
		payload.du_unit = formData.meta_data?.unit_du?.id!;
		payload.vat_type_id = formData.vat_type?.id ?? 868;
		payload.vat_percentage = vatCharge;
		payload.erp_pr_no = formData.erp_pr_no ?? "";
		payload.assert_no = formData.asset_no ?? "";
		payload.part_no = formData.part_no ?? "";
		payload.du_unit_price = Number(formData.meta_data?.inventory_item_supplier?.purchase_price ?? 0);
		payload.ref_price = formData.meta_data?.inventory_item_info?.reference_price ?? 0;
		payload.sku_unit_price = Number(formData.meta_data?.inventory_item_supplier?.price_unit ?? 0);
		payload.sku_price = Number(formData.qty ?? 0) * (formData.meta_data?.inventory_item_supplier?.price_unit ?? 0);
		payload.discount_rate = discountPerBills;
		payload.net_total = netTotal;
		payload.free_items = ((formData as any).free_items as any[]).map(element => FreeItem.mapFromFormModel(element));

		return payload;
	}
}

export class FreeItem {
	id: number | null;
	inventory_item_info_id: number;
	free_inventory_item_info_id: number | null;
	inventory_type_id: number;
	erp_group_id: string;
	gl_id: string;
	sku_qty: number;
	du_qty: number;
	sku_unit: number;
	du_unit: number;
	bill_type_id: number;

	static mapFromFormModel(formData: FormGroup<ItemFormModel>["value"]): FreeItem {
		const payload: FreeItem = new FreeItem();

		payload.id = formData.new_item ? null : Number(formData.id!);
		payload.inventory_item_info_id = Number(formData.item_id!);
		payload.free_inventory_item_info_id = formData.free_inventory_item_info_id!
			? Number(formData.free_inventory_item_info_id!)
			: null;
		payload.inventory_type_id = Number(formData.meta_data?.inventory_type.id);
		payload.erp_group_id = formData.meta_data?.inventory_item_info?.erp_item_group_id ?? "";
		payload.gl_id = formData.meta_data?.inventory_item_info?.gl_id ?? "";
		payload.sku_qty = Number(formData.qty!);
		payload.du_qty = Number(formData.qty ?? 0) * Number(formData.meta_data?.inventory_item_supplier?.sku_to_du ?? 0);
		payload.sku_unit = formData.meta_data?.inventory_item_supplier?.stock_keeping_unit?.id!;
		payload.du_unit = formData.meta_data?.unit_du?.id!;
		payload.bill_type_id = formData.free_type_id!;

		return payload;
	}
}
