import { IEnumV2 } from "../base/IEnumV2";

export interface IItemLevel {
	total_billable_amount: number;
	item_level_bill: IItemLevelBill;
	item_level_bill_excess: IItemLevelBill;
}

interface IItemLevelBill {
	item_id: number;
	item_name: string;
	item_type: string;
	order_item_id: number;
	income_type_id: number;
	income_type_name: string;
	income_type_name_regional: string;
	price_per_unit: number;
	cover_type: IEnumV2 | null;
	is_reimbursable: number;
	is_income_type: number;
	total_price: number;
	discount_price: number;
	round_price: number;
	chargeable_amount: number;
}
