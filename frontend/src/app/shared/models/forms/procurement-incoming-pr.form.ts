import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { VatTypeEnum } from "@shared/enums/vat-type.enum";
import { addDuration, getCurrentDateTime } from "@shared/functions";
import {
	getDiscountPerBill,
	getNetTotal,
	getOriginalVat,
	getVatAmount
} from "@shared/functions/procurement-incoming-pr-utility.function";
import { IChipSet } from "@ui/chips/chips.interfaces";
import {
	ExistingItemViewModel,
	PrDetailViewModel,
	ProcurementIncomingPrGroupPrViewModel
} from "../view/procurement-incoming-pr-group-pr.view";
import { InventoryPurchaseRequestItemListViewModel } from "../view/inventory-purchase-request.view";
import { IInventoryMasterApprovalCommitteeTeams } from "../interfaces/http/IInventoryMasterApprovalCommitteeMembers";
import { FreeTypeEnum } from "@shared/enums/free-type.enum";
import { InventoryItemPromotionTypeEnum } from "@shared/enums/inventory-item-promotion-type.enum";
import { IfreeType, IInventoryItemsSupplierData } from "../interfaces/http/IInventoryMasterInventoryItem";
import { EnumV2ViewModel } from "../view/enum-v2.view";
import { InventoryPOReceiveViewModel } from "../view/inventory-po-receive.view";
import { VendorViewModel } from "../view/inventory-master-inventory-item.view";

export class ProcurementIncomingPrFormModel {
	pr_no: FormControl<string | null> = new FormControl(null);
	pr_type_id: FormControl<number | null> = new FormControl(null);
	stock_id: FormControl<number | null> = new FormControl(null);
	cost_center: FormControl<string | null> = new FormControl(null);
	pr_note: FormControl<string | null> = new FormControl(null);
	budget_type: FormControl<string | null> = new FormControl(null);
	budget_sub_type: FormControl<string | null> = new FormControl(null);
	total_budget: FormControl<string | null> = new FormControl(null);
	purchase_type_id: FormControl<number | null> = new FormControl(null);
	purchase_type: FormControl<string | null> = new FormControl(null);
	po_type_id: FormControl<number | null> = new FormControl(null);
	po_type: FormControl<string | null> = new FormControl(null);
	project_id: FormControl<number | null> = new FormControl(null);
	project: FormControl<string | null> = new FormControl(null);
	priority_id: FormControl<number | null> = new FormControl(null);
	created_by_id: FormControl<string | null> = new FormControl(null);
	create_by: FormControl<string | null> = new FormControl(null);
	po_list: FormArray<FormGroup<PoFormModel>> = new FormArray<FormGroup<PoFormModel>>([
		// new FormGroup(new PoFormModel())
		// new FormGroup(PoFormModel.mapFromViewModel({} as any, VatTypeEnum.NOT_INCLUDE)),
		// new FormGroup(PoFormModel.mapFromViewModel({} as any, VatTypeEnum.EXEMPT))
	]);
	meta_data: FormControl<ProcurementIncomingPrGroupPrViewModel | null> = new FormControl(null);

	static mapFromViewModel(
		viewData: ProcurementIncomingPrGroupPrViewModel,
		vatCharge: number,
		fineRatePerDay: number,
		itemFreshnessId: number
	): ProcurementIncomingPrFormModel {
		const formData: ProcurementIncomingPrFormModel = new ProcurementIncomingPrFormModel();

		formData.pr_no.setValue(viewData.pr_details.at(0)?.pr_number ?? null);
		formData.pr_type_id.setValue(null);
		formData.stock_id.setValue(viewData.pr_details.at(0)?.stock_details?.id ?? null);
		formData.cost_center.setValue(viewData.pr_details.at(0)?.cost_center ?? null);
		formData.budget_type.setValue(viewData.pr_details.at(0)?.budget_type ?? null);
		formData.budget_sub_type.setValue(viewData.pr_details.at(0)?.budget_sub_type ?? null);
		formData.meta_data.setValue(viewData);

		for (const existingItem of viewData.existing_items) {
			formData.po_list.push(
				new FormGroup(PoFormModel.mapFromViewModel(existingItem, vatCharge, fineRatePerDay, itemFreshnessId))
			);
		}

		if (!viewData.existing_items.length) {
			formData.po_list.push(new FormGroup(new PoFormModel(vatCharge, fineRatePerDay)));
		}

		return formData;
	}

	static mapFromPoViewModel(
		viewData: InventoryPOReceiveViewModel[],
		vatCharge: number,
		fineRatePerDay: number,
		itemFreshnessId: number
	): ProcurementIncomingPrFormModel {
		const formData: ProcurementIncomingPrFormModel = new ProcurementIncomingPrFormModel();
		const existingItems = viewData.map(element => ExistingItemViewModel.mapFromPoViewModel(element));

		formData.pr_no.setValue(viewData.at(0)?.free_pr_no ?? null);
		formData.purchase_type.setValue(viewData.at(0)?.purchase_type?.purchase_type_name ?? null);
		formData.po_type.setValue(viewData.at(0)?.po_type?.name ?? null);
		formData.project.setValue(viewData.at(0)?.project?.project_name ?? null);
		formData.create_by.setValue((viewData.at(0)?.staff_details as any)?.person_full_name ?? null);
		formData.pr_type_id.setValue(viewData.at(0)?.free_pr_type?.id ?? null);
		formData.stock_id.setValue(viewData.at(0)?.stock?.id ?? null);
		formData.cost_center.setValue(viewData.at(0)?.cost_center ?? null);
		formData.budget_type.setValue(viewData.at(0)?.budget_type ?? null);
		formData.budget_sub_type.setValue(viewData.at(0)?.budget_sub_type ?? null);
		formData.total_budget.setValue((viewData.at(0)?.total_budget ?? 0).toString());
		formData.meta_data.setValue({
			pr_details: viewData
				.flatMap(element =>
					element.purchase_request_items.map(item =>
						PrDetailViewModel.mapFromPoViewModel(element, item.purchase_request)
					)
				)
				.filter((obj1, i, arr) => arr.findIndex(obj2 => obj2.id === obj1.id) === i),
			existing_items: existingItems,
			new_items: []
		});

		for (let i = 0; i < viewData.length; i++) {
			const existingItem = existingItems.at(i)!;
			const data = viewData.at(i)!;

			formData.po_list.push(
				new FormGroup({
					...PoFormModel.mapFromViewModel(existingItem, vatCharge, fineRatePerDay, itemFreshnessId),
					id: new FormControl<number | null>(data.id),
					po_no: new FormControl<string | null>(data.po_no),
					erp_po_no: new FormControl<string | null>(data.erp_po_no),
					po_note: new FormControl<string | null>(data.po_note),
					egp_no: new FormControl<string | null>(data.egp_no),
					egp_contract_no: new FormControl<string | null>(data.egp_contact_no),
					approval_team: new FormControl<IInventoryMasterApprovalCommitteeTeams | null>(data.approval_team),
					approval_team_name: new FormControl<string | null>(data.approval_team.name),
					file_id: new FormControl<number | null>(data.document?.id)
				})
			);
		}

		return formData;
	}
}

export class PoFormModel {
	id: FormControl<number | null> = new FormControl(null);
	po_prefix: FormControl<number | null> = new FormControl(null);
	po_prefix_name: FormControl<string | null> = new FormControl(null);
	erp_po_no: FormControl<string | null> = new FormControl(null);
	vendor_name: FormControl<string | null> = new FormControl(null);
	vendor_name_local: FormControl<string | null> = new FormControl(null);
	vendor_id: FormControl<string | null> = new FormControl(null);
	vendor: FormControl<number | null> = new FormControl(null, Validators.required);
	payment_types: FormControl<IChipSet[] | null> = new FormControl([]);
	vat_type: FormControl<VatTypeEnum | null> = new FormControl(null);
	vat_percent: FormControl<number | null> = new FormControl(null);
	expect_date: FormControl<string | null> = new FormControl();
	fine_rate_per_day: FormControl<string | null> = new FormControl(null);
	po_note: FormControl<string | null> = new FormControl(null);
	po_no: FormControl<string | null> = new FormControl(null);
	egp_no: FormControl<string | null> = new FormControl(null);
	egp_contract_no: FormControl<string | null> = new FormControl(null);
	approval_team: FormControl<IInventoryMasterApprovalCommitteeTeams | null> = new FormControl(
		null,
		Validators.required
	);
	approval_team_name: FormControl<string | null> = new FormControl(null, Validators.required);
	file: FormControl<any | null> = new FormControl(null);
	file_id: FormControl<number | null> = new FormControl(null);
	items: FormArray<FormGroup<ItemFormModel>> = new FormArray<FormGroup<ItemFormModel>>([]);
	sub_total: FormControl<number | null> = new FormControl(null);
	discount_per_bills: FormControl<number | null> = new FormControl(null);
	net_total: FormControl<string | null> = new FormControl(null);
	net_total_temp: FormControl<string | null> = new FormControl(null);
	net_total_default: FormControl<string | null> = new FormControl(null);
	net_total_reconciliation: FormControl<string | null> = new FormControl(null);
	net_total_reconciliation_temp: FormControl<string | null> = new FormControl(null);
	vat: FormControl<string | null> = new FormControl(null);
	vat_temp: FormControl<string | null> = new FormControl(null);
	vat_amount: FormControl<string | null> = new FormControl(null);
	vat_amount_temp: FormControl<string | null> = new FormControl(null);
	vat_amount_default: FormControl<string | null> = new FormControl(null);
	vat_reconciliation: FormControl<string | null> = new FormControl(null);
	vat_reconciliation_temp: FormControl<string | null> = new FormControl(null);
	grand_total: FormControl<string | null> = new FormControl(null);
	grand_total_temp: FormControl<string | null> = new FormControl(null);
	grand_total_default: FormControl<string | null> = new FormControl(null);
	grand_total_reconciliation: FormControl<string | null> = new FormControl(null);
	grand_total_reconciliation_temp: FormControl<string | null> = new FormControl(null);
	updated_at: FormControl<string | null> = new FormControl(null);
	updated_by_name: FormControl<string | null> = new FormControl(null);
	meta_data: FormControl<ExistingItemViewModel | null> = new FormControl(null);
	is_new_item: FormControl<boolean | null> = new FormControl(true);

	constructor(vatCharge: number, fineRatePerDay: number) {
		this.vat_percent.setValue(vatCharge);
		this.vat.setValue(vatCharge.toString());
		this.fine_rate_per_day.setValue(fineRatePerDay.toString());
	}

	static mapFromViewModel(
		viewData: ExistingItemViewModel,
		vatCharge: number,
		fineRatePerDay: number,
		itemFreshnessId: number
	) {
		const formData: PoFormModel = new PoFormModel(vatCharge, fineRatePerDay);

		formData.vendor_id.setValue(viewData.vendor?.vendor_id ?? "");
		formData.vendor.setValue(viewData.vendor?.id ?? null);
		formData.vendor_name.setValue(viewData.vendor?.vendor_name ?? "");
		formData.vendor_name_local.setValue(viewData.vendor?.vendor_name_local ?? "");
		formData.payment_types.setValue(
			viewData.vendor?.payment_method.map(element => {
				const data: IChipSet = { id: element.id, value: element.name };

				return data;
			}) ?? []
		);
		formData.vat_type.setValue((viewData.vendor?.vat_type?.name as any) ?? VatTypeEnum.NOT_INCLUDE);
		formData.meta_data.setValue(viewData);

		for (const item of viewData.items) {
			formData.items.push(new FormGroup(ItemFormModel.mapFromViewModel(item, vatCharge, itemFreshnessId, false)));
			const freeItems = (
				item.inventory_item_supplier?.inventory_item_supplier_promotion_criteria.filter(
					element => element.promotion_type.name === InventoryItemPromotionTypeEnum.FREE_ITEM
				) ?? []
			).flatMap(element => element.inventory_item_supplier_free_items);

			for (const freeItem of freeItems) {
				formData.items.push(
					new FormGroup(ItemFormModel.mapFromViewModelFreeItem(freeItem, formData.items.at(-1), itemFreshnessId, true))
				);
			}
		}

		const vatType = (formData.vat_type.value as any) ?? VatTypeEnum.NOT_INCLUDE;
		const subTotal = formData.items.value.map(element => element.sub_total ?? 0).reduce((a, b) => a + b, 0);
		const discountPerBills = getDiscountPerBill(
			subTotal,
			vatCharge,
			Number(viewData.vendor?.discount_rate_per_bill_status ? viewData.vendor?.discount_rate_per_bill : 0),
			vatType
		);
		const originalVatAmount = getOriginalVat(subTotal, vatCharge);
		const netTotal = getNetTotal(subTotal, discountPerBills, originalVatAmount, vatType);
		const vatAmount =
			vatType === VatTypeEnum.EXEMPT
				? 0
				: getVatAmount(netTotal, vatCharge, subTotal, viewData.vendor?.discount_rate_per_bill_status ? true : false);

		const grandTotal = (netTotal + vatAmount).toFixed(2);

		formData.sub_total.setValue(subTotal);
		formData.discount_per_bills.setValue(discountPerBills);
		formData.net_total.setValue(netTotal.toString());
		formData.net_total_default.setValue(netTotal.toString());
		formData.vat_amount.setValue(vatAmount.toString());
		formData.vat_amount_default.setValue(vatAmount.toString());
		formData.grand_total.setValue(grandTotal.toString());
		formData.grand_total_default.setValue(grandTotal.toString());
		formData.is_new_item.setValue(false);
		const expectDate = addDuration(getCurrentDateTime(), viewData.vendor?.default_days ?? 0, "day").format(
			"YYYY-MM-DD"
		);
		formData.expect_date.setValue(viewData.vendor ? expectDate : null);

		return formData;
	}

	static updateNewVendor(form: FormGroup<PoFormModel>, httpData: IInventoryItemsSupplierData): void {
		const { meta_data, vat_type, payment_types, expect_date } = form.controls;
		const expectDate = addDuration(getCurrentDateTime(), httpData.vendor_id?.default_days ?? 0, "day").format(
			"YYYY-MM-DD"
		);

		expect_date.setValue(expectDate);
		meta_data.setValue({ ...meta_data.getRawValue()!, vendor: VendorViewModel.mapFromHttpModel(httpData.vendor_id) });
		vat_type.setValue((httpData.vat_type?.name as any) ?? VatTypeEnum.NOT_INCLUDE);
		payment_types.setValue(
			httpData.vendor_id?.payment_method.map(element => {
				const data: IChipSet = { id: element.id, value: element.name };

				return data;
			}) ?? []
		);
	}

	static updateCalculation(form: FormGroup<PoFormModel>): void {
		const formData = form.controls;
		const vatType = (form.value?.vat_type as any) ?? VatTypeEnum.NOT_INCLUDE;
		const subTotal = formData.items.value.map(element => element.sub_total ?? 0).reduce((a, b) => a + b, 0);
		const vatCharge = form.value.vat_percent ?? 0;
		const discountPerBills = getDiscountPerBill(
			subTotal,
			form.value.vat_percent!,
			Number(
				form.value.meta_data?.vendor?.discount_rate_per_bill_status
					? form.value.meta_data?.vendor?.discount_rate_per_bill
					: 0
			),
			vatType
		);
		const originalVatAmount = getOriginalVat(subTotal, vatCharge);
		const netTotal = getNetTotal(subTotal, discountPerBills, originalVatAmount, vatType);
		const vatAmount =
			vatType === VatTypeEnum.EXEMPT
				? 0
				: getVatAmount(
						netTotal,
						vatCharge,
						subTotal,
						form.value.meta_data?.vendor?.discount_rate_per_bill_status ? true : false
				  );
		const grandTotal = (netTotal + vatAmount).toFixed(2);

		formData.sub_total.setValue(subTotal);
		formData.discount_per_bills.setValue(discountPerBills);
		formData.net_total.setValue(netTotal.toString());
		formData.net_total_default.setValue(netTotal.toString());
		formData.vat_amount.setValue(vatAmount.toString());
		formData.vat_amount_default.setValue(vatAmount.toString());
		formData.grand_total.setValue(grandTotal.toString());
		formData.grand_total_default.setValue(grandTotal.toString());
	}
}

export class ItemFormModel {
	id: FormControl<number | null> = new FormControl(null);
	item_id: FormControl<number | null> = new FormControl(null, Validators.required);
	erp_pr_no: FormControl<string | null> = new FormControl(null);
	asset_no: FormControl<string | null> = new FormControl(null);
	part_no: FormControl<string | null> = new FormControl(null);
	qty: FormControl<string | null> = new FormControl(null, Validators.required);
	meta_data: FormControl<InventoryPurchaseRequestItemListViewModel | null> = new FormControl(null);
	// free_items: FormArray<FormGroup<FreeItemFormModel>> = new FormArray<FormGroup<FreeItemFormModel>>([]);
	is_free_item: FormControl<boolean | null> = new FormControl(false);
	is_master_free_item: FormControl<boolean | null> = new FormControl(false);
	free_type_id: FormControl<number | null> = new FormControl(null);
	free_type_name: FormControl<FreeTypeEnum | null> = new FormControl(FreeTypeEnum.IN_BILL);
	free_inventory_item_info_id: FormControl<number | null> = new FormControl(null);
	parent_form: FormControl<FormGroup<ItemFormModel> | null> = new FormControl(null);
	sub_total: FormControl<number | null> = new FormControl(null);
	discount_per_bills: FormControl<number | null> = new FormControl(null);
	net_total: FormControl<string | null> = new FormControl(null);
	net_total_default: FormControl<string | null> = new FormControl(null);
	vat_amount: FormControl<string | null> = new FormControl(null);
	vat_amount_default: FormControl<string | null> = new FormControl(null);
	grand_total: FormControl<string | null> = new FormControl(null);
	grand_total_default: FormControl<string | null> = new FormControl(null);
	vat_type: FormControl<EnumV2ViewModel | null> = new FormControl(null);
	item_freshness: FormControl<number | null> = new FormControl(null);
	new_item: FormControl<boolean | null> = new FormControl(true);

	static mapFromViewModel(
		viewData: InventoryPurchaseRequestItemListViewModel,
		vatCharge: number,
		itemFreshnessId: number,
		new_item: boolean
	): ItemFormModel {
		const formData: ItemFormModel = new ItemFormModel();
		const vatType = (viewData?.vat_type?.name as any) ?? VatTypeEnum.NOT_INCLUDE;
		const subTotal =
			Number(viewData.required_qty ?? 0) * Number((viewData.inventory_item_supplier?.price_unit ?? 0).toFixed(2));
		const discountPercent = viewData.promotion_discount_percent
			? subTotal >= (viewData.promotion_discount_minimum_amount ?? 0)
				? viewData.promotion_discount_percent
				: 0
			: 0;
		const discountPerBills = getDiscountPerBill(subTotal, vatCharge, discountPercent, vatType);
		const originalVatAmount = getOriginalVat(subTotal, vatCharge);
		const netTotal = getNetTotal(subTotal, discountPerBills, originalVatAmount, vatType);
		const vatAmount = vatType === VatTypeEnum.EXEMPT ? 0 : getVatAmount(netTotal, vatCharge, subTotal, true);
		const grandTotal = (netTotal + vatAmount).toFixed(2);

		formData.id.setValue(viewData.id);
		formData.item_id.setValue(viewData.inventory_item_info.id);
		formData.meta_data.setValue(viewData);
		formData.qty.setValue(viewData.required_qty.toString());
		formData.is_free_item.setValue(false);
		formData.sub_total.setValue(subTotal);
		formData.discount_per_bills.setValue(discountPerBills);
		formData.net_total.setValue(netTotal.toString());
		formData.net_total_default.setValue(netTotal.toString());
		formData.vat_amount.setValue(vatAmount.toString());
		formData.vat_amount_default.setValue(vatAmount.toString());
		formData.grand_total.setValue(grandTotal);
		formData.grand_total_default.setValue(grandTotal);
		formData.vat_type.setValue(viewData?.vat_type ? EnumV2ViewModel.mapFromHttpModel(viewData?.vat_type) : null);
		formData.item_freshness.setValue(itemFreshnessId);
		formData.new_item.setValue(new_item);

		return formData;
	}

	static mapFromViewModelFreeItem(
		viewData: IfreeType,
		parentForm: FormGroup<ItemFormModel>,
		itemFreshnessId: number,
		isMasterFreeItem: boolean
	): ItemFormModel {
		const formData: ItemFormModel = new ItemFormModel();

		formData.id.setValue(viewData?.id);
		formData.item_id.setValue(viewData?.free_item_name_dto.id);
		formData.meta_data.setValue({
			...parentForm.value.meta_data,
			inventory_item_id: viewData?.free_item_name_dto.item_id,
			inventory_item_name: viewData?.free_item_name_dto.name
		} as any);
		formData.qty.setValue(viewData?.quantity ?? "0");
		formData.is_free_item.setValue(true);
		formData.free_type_id.setValue(viewData?.free_type?.id ?? null);
		formData.free_type_name.setValue((viewData?.free_type?.name as FreeTypeEnum) ?? null);
		formData.free_inventory_item_info_id.setValue(viewData?.id);
		formData.item_freshness.setValue(itemFreshnessId);
		formData.is_master_free_item.setValue(isMasterFreeItem);
		formData.parent_form.setValue(parentForm);

		return formData;
	}

	static updateCalculation(form: FormGroup<ItemFormModel>, vatCharge: number): void {
		const formData = form.controls;
		const vatType = formData.vat_type.value!.name as any;
		const subTotal =
			Number(formData.qty.value ?? 0) * (formData.meta_data.value!.inventory_item_supplier?.price_unit ?? 0);
		const discountPercent = formData.meta_data.value?.promotion_discount_percent
			? subTotal >= (formData.meta_data.value?.promotion_discount_minimum_amount ?? 0)
				? formData.meta_data.value?.promotion_discount_percent
				: 0
			: 0;
		const discountPerBills = getDiscountPerBill(subTotal, vatCharge, discountPercent, vatType);
		const originalVatAmount = getOriginalVat(subTotal, vatCharge);
		const netTotal = getNetTotal(subTotal, discountPerBills, originalVatAmount, vatType);
		const vatAmount = vatType === VatTypeEnum.EXEMPT ? 0 : getVatAmount(netTotal, vatCharge, subTotal, true);
		const grandTotal = (netTotal + vatAmount).toFixed(2);

		formData.sub_total.setValue(subTotal);
		formData.discount_per_bills.setValue(discountPerBills);
		formData.net_total.setValue(netTotal.toString());
		formData.net_total_default.setValue(netTotal.toString());
		formData.vat_amount.setValue(vatAmount.toString());
		formData.vat_amount_default.setValue(vatAmount.toString());
		formData.grand_total.setValue(grandTotal);
		formData.grand_total_default.setValue(grandTotal);
	}
}
