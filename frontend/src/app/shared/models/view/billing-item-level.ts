import { IItemLevel } from "../interfaces/http/IItemLevel";
import { EnumV2CamelCaseViewModel } from "./enum-v2-camel-case.view";

export interface IBillingItemLevelViewModel {
	totalBillableAmount: number;
	itemLevelBill: IItemLevelBillViewModel;
	itemLevelBillExcess: IItemLevelBillViewModel | null;
}

interface IItemLevelBillViewModel {
  itemId: number;
  itemName: string;
	incomeTypeId: number;
	incomeTypeName: string;
	incomeTypeNameRegional: string;
	pricePerUnit: number;
	coverType: EnumV2CamelCaseViewModel | null;
	isReimbursable: number;
	isIncomeType: number;
	totalPrice: number;
	discountPrice: number;
	roundPrice: number;
	chargeableAmount: number;
}

export class BillingItemLevelViewModel implements IBillingItemLevelViewModel {
	totalBillableAmount: number;
	itemLevelBill: IItemLevelBillViewModel;
	itemLevelBillExcess: IItemLevelBillViewModel;

	static mapFromHttpModel(httpData: IItemLevel): IBillingItemLevelViewModel {
		const viewData: IBillingItemLevelViewModel = new BillingItemLevelViewModel();

		viewData.totalBillableAmount = httpData.total_billable_amount;
		viewData.itemLevelBill = ItemLevelBillViewModel.mapFromHttpModel(httpData.item_level_bill);
		viewData.itemLevelBillExcess = httpData.item_level_bill_excess
			? ItemLevelBillViewModel.mapFromHttpModel(httpData.item_level_bill_excess)
			: null;

		return viewData;
	}
}

class ItemLevelBillViewModel implements IItemLevelBillViewModel {
	itemId: number;
  itemName: string;
	incomeTypeId: number;
	incomeTypeName: string;
	incomeTypeNameRegional: string;
	pricePerUnit: number;
	coverType: EnumV2CamelCaseViewModel | null;
	isReimbursable: number;
	isIncomeType: number;
	totalPrice: number;
	discountPrice: number;
	roundPrice: number;
	chargeableAmount: number;

	static mapFromHttpModel(
		httpData: IItemLevel["item_level_bill"] | IItemLevel["item_level_bill_excess"]
	): IItemLevelBillViewModel {
		const viewData: IItemLevelBillViewModel = new ItemLevelBillViewModel();

		viewData.itemId = httpData.item_id;
		viewData.itemName = httpData.item_name;
		viewData.incomeTypeId = httpData.income_type_id;
		viewData.incomeTypeName = httpData.income_type_name;
		viewData.incomeTypeNameRegional = httpData.income_type_name_regional;
		viewData.pricePerUnit = httpData.price_per_unit;
		viewData.coverType = httpData.cover_type ? EnumV2CamelCaseViewModel.mapFromHttpModel(httpData.cover_type)! : null;
		viewData.isReimbursable = httpData.is_reimbursable;
		viewData.isIncomeType = httpData.is_income_type;
		viewData.totalPrice = httpData.total_price;
		viewData.discountPrice = httpData.discount_price;
		viewData.roundPrice = httpData.round_price;
		viewData.chargeableAmount = httpData.chargeable_amount;

		return viewData;
	}
}
