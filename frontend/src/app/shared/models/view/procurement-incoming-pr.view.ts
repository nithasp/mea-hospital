import { InventoryPriorityEnum, PRTypeEnum } from "@shared/enums/inventory.enum";
import { ConcurrencyRequestV2ViewModel } from "./concurrency-request-v-2.view";
import { PrStatusEnum } from "@shared/enums/pr-status.enum";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IIncomingPr } from "../interfaces/http/IIncomingPr";
import { InventoryMasterStockOverviewViewModel } from "./inventory-master-stock-overview.view";
import { InventoryPurchaseRequestItemListViewModel } from "./inventory-purchase-request.view";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";

export class ProcurementIncomingPrViewModel extends ConcurrencyRequestV2 {
	pr_no: string;
	pr_type: PRTypeEnum;
	stock: InventoryMasterStockOverviewViewModel;
	pr_status: PrStatusEnum;
	purchase_request_items: InventoryPurchaseRequestItemListViewModel[];
	pr_amount: number;
	po_no: string | null;
	pr_note: string | null;
	vendor_name_chips: IChipSet[];
	items: InventoryPurchaseRequestItemListViewModel[];
	priority: InventoryPriorityEnum;
	cancel_note: string | null;

	static mapFromHttpModel(httpData: IIncomingPr): ProcurementIncomingPrViewModel {
		const viewData = new ProcurementIncomingPrViewModel();
		const concurrencyData = ConcurrencyRequestV2ViewModel.mapFromHttpModel(httpData);

		viewData.pr_no = httpData.pr_no;
		viewData.pr_type = httpData.pr_type.name as PRTypeEnum;
		viewData.stock = InventoryMasterStockOverviewViewModel.mapFromHttpModel(httpData.stock);
		viewData.pr_status = httpData.pr_status.name as PrStatusEnum;
		viewData.purchase_request_items = httpData.purchase_request_items.map(element =>
			InventoryPurchaseRequestItemListViewModel.mapFromHttpModel(element)
		);
		viewData.pr_amount = 0;
		viewData.po_no = httpData.po_no;
		viewData.pr_note = httpData.pr_note;
		viewData.vendor_name_chips = httpData.purchase_request_items
			.filter(element => element.vendor_id)
			.map(elment => {
				const chip: IChipSet = {
					id: elment.vendor_id,
					value: elment.vendor_name
				};

				return chip;
			});
		viewData.items = httpData.purchase_request_items.map(element =>
			InventoryPurchaseRequestItemListViewModel.mapFromHttpModel(element)
		);
		viewData.priority = httpData.priority.name as InventoryPriorityEnum;
		viewData.cancel_note = httpData.cancel_note;

		return { ...viewData, ...concurrencyData };
	}
}
