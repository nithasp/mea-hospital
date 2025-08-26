import { InventoryPurchaseRequestItemListViewModel } from "./inventory-purchase-request.view";
import { IExistingItem, IGroupPr, IPrDetail } from "../interfaces/http/IGroupPr";
import { VendorViewModel } from "./inventory-master-inventory-item.view";
import { InventoryMasterStockOverviewViewModel } from "./inventory-master-stock-overview.view";
import { InventoryPOReceiveViewModel } from "./inventory-po-receive.view";
import { IInventoryPurchaseRequest, IPurchaseRequestItem } from "../interfaces/http/IInventoryPurchaseRequest";

export class ProcurementIncomingPrGroupPrViewModel {
	pr_details: PrDetailViewModel[];
	existing_items: ExistingItemViewModel[];
	new_items: InventoryPurchaseRequestItemListViewModel[];

	static mapFromHttpModel(httpData: IGroupPr): ProcurementIncomingPrGroupPrViewModel {
		const viewData: ProcurementIncomingPrGroupPrViewModel = new ProcurementIncomingPrGroupPrViewModel();

		viewData.pr_details = httpData.pr_details.map(element => PrDetailViewModel.mapFromHttpModel(element));
		viewData.existing_items = httpData.existing_items.map(element => ExistingItemViewModel.mapFromHttpModel(element));
		viewData.new_items = httpData.new_items.map(element =>
			InventoryPurchaseRequestItemListViewModel.mapFromHttpModel(element)
		);

		return viewData;
	}
}

export class PrDetailViewModel {
	id: number;
	pr_number: string;
	pr_type: string;
	stock: string;
	stock_details: InventoryMasterStockOverviewViewModel;
	cost_center: string | null;
	pr_note: string | null;
	budget_type: string;
	budget_sub_type: string | null;
	total_budget: number | null;
	remaining_budget: number | null;
	purchase_type: string;
	po_type: string;
	project: string | null;
	created_by: string;
	priority: string;

	static mapFromHttpModel(httpData: IPrDetail): PrDetailViewModel {
		const viewData: PrDetailViewModel = new PrDetailViewModel();

		viewData.id = httpData.id;
		viewData.pr_number = httpData.pr_number;
		viewData.pr_type = httpData.pr_type;
		viewData.stock = httpData.stock;
		viewData.cost_center = httpData.cost_center;
		viewData.pr_note = httpData.pr_note;
		viewData.budget_type = httpData.budget_type;
		viewData.budget_sub_type = httpData.budget_sub_type;
		viewData.total_budget = httpData.total_budget;
		viewData.remaining_budget = httpData.remaining_budget;
		viewData.purchase_type = httpData.purchase_type;
		viewData.po_type = httpData.po_type;
		viewData.project = httpData.project;
		viewData.created_by = httpData.created_by;
		viewData.priority = httpData.priority;
		viewData.stock_details = InventoryMasterStockOverviewViewModel.mapFromHttpModel(httpData.stock_details);

		return viewData;
	}

	static mapFromPoViewModel(
		httpData: InventoryPOReceiveViewModel,
		prData: IInventoryPurchaseRequest
	): PrDetailViewModel {
		const viewData: PrDetailViewModel = new PrDetailViewModel();

		viewData.id = prData.id;
		viewData.pr_number = prData?.pr_no ?? httpData.free_pr_no ?? "-";
		viewData.pr_type = prData?.pr_type?.name ?? httpData.free_pr_type?.name ?? "-";
		viewData.stock = httpData.stock?.stock_name;
		viewData.cost_center = httpData.cost_center;
		viewData.pr_note = prData?.pr_note ?? "-";
		viewData.budget_type = httpData.budget_type;
		viewData.budget_sub_type = httpData.budget_sub_type;
		viewData.total_budget = httpData.total_budget;
		viewData.remaining_budget = null;
		viewData.purchase_type = httpData.purchase_type?.purchase_type_name;
		viewData.po_type = httpData.po_type?.name;
		viewData.project = httpData.project?.project_name;
		viewData.created_by = httpData.purchase_order_items?.at(0)?.created_by!;
		viewData.priority = httpData.priority?.name;
		viewData.stock_details = InventoryMasterStockOverviewViewModel.mapFromHttpModel(httpData.stock);

		return viewData;
	}
}

export class ExistingItemViewModel {
	vendor: VendorViewModel | null;
	items: InventoryPurchaseRequestItemListViewModel[];
	pr_details: PrDetailViewModel[];

	static mapFromHttpModel(httpData: IExistingItem): ExistingItemViewModel {
		const viewData: ExistingItemViewModel = new ExistingItemViewModel();

		viewData.pr_details = httpData.po_pr_details
			.filter((obj1, i, arr) => arr.findIndex(obj2 => obj2.id === obj1.id) === i)
			.map(element => PrDetailViewModel.mapFromHttpModel(element));
		viewData.vendor = httpData.vendor ? VendorViewModel.mapFromHttpModel(httpData.vendor) : null;
		viewData.items = [];

		for (const item of httpData.items) {
			viewData.items.push(InventoryPurchaseRequestItemListViewModel.mapFromHttpModel(item));
		}

		return viewData;
	}

	static mapFromPoViewModel(httpData: InventoryPOReceiveViewModel): ExistingItemViewModel {
		const viewData: ExistingItemViewModel = new ExistingItemViewModel();

		viewData.pr_details = httpData.purchase_request_items.map(element => element.purchase_request.id) as any;
		viewData.vendor = httpData.vendor ? VendorViewModel.mapFromHttpModel(httpData.vendor) : null;
		viewData.items = [];

		for (const item of httpData.purchase_order_items) {
			const data: IPurchaseRequestItem = {
				inventory_item_info: item.inventory_item_info as any,
				required_qty: item.sku_qty,
				inventory_item_name: item.inventory_item_info.item_name!,
				unit_du: item.du_unit,
				unit_price: item.inventory_item_info.last_purchase_price,
				vendor_name: httpData.vendor.vendor_name,
				vat_charges: item.vat_percentage,
				vat_type: item.vat_type,
				vendor: httpData.vendor,
				inventory_type: item.inventory_type as any,
				note: item.note,
				inventory_item_id: item.inventory_item_info.item_id,
				vendor_id: httpData.vendor.vendor_id,
				inventory_item_supplier: null,
				id: item.id,
				is_active: item.is_active,
				created_at: item.created_at ?? "",
				created_by: item.created_by ?? "",
				created_by_name: item.created_by_name ?? ""
			};

			viewData.items.push(
				InventoryPurchaseRequestItemListViewModel.mapFromHttpModel({
					...data,
					inventory_item_supplier: {
						...item.inventory_item_supplier,
						inventory_item_supplier_promotion_criteria: []
					} as any
				})
			);
		}

		return viewData;
	}
}
