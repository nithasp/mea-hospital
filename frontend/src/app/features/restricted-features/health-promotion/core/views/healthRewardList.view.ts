import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IHealthReward, ProductStockType, RewardExchangeType, RewardTypeType } from "../interfaces/http/IHealthReward";

export class HealthRewardListViewModel extends ConcurrencyRequest {
	id: number;
	product_code: string;
	product_name: string;
	amount: number;
	status: number; // 1=ใช้งาน 2=ไม่ใช้งาน
	detail: string;
	image_id: number;
  total_product: number;

	reward_type: RewardTypeType; // 1=สิ่งของ 2=เงินสด
	reward_type_id: number;
	reward_type_name: string;
	reward_exchange: RewardExchangeType; // 1=แลก MEA Coin 2=เฉพาะซีซัน
	reward_exchange_id: number;
	reward_exchange_name: string;
	mea_coin: number;
	limited_exchange: boolean;
	count_limited_exchange: number;
	product_stock: ProductStockType[];

	// TODO: missing keys
	create_by: string;
	create_at: string; // date
	update_at: string; //date

	static mapFromHttpModel(httpData: IHealthReward): HealthRewardListViewModel {
		const viewData = new HealthRewardListViewModel();
		viewData.id = httpData.id;
		viewData.product_code = httpData.product_code;
		viewData.product_name = httpData.product_name;
		viewData.amount = httpData.amount;
		viewData.status = httpData.status;
		viewData.detail = httpData.detail;
		viewData.image_id = httpData.image_id;
    viewData.total_product = httpData.total_product;
		viewData.reward_type = httpData.reward_type;
		viewData.reward_type_id = httpData.reward_type.id;
		viewData.reward_type_name = httpData.reward_type.name;
		viewData.reward_exchange = httpData.reward_exchange;
		viewData.reward_exchange_id = httpData.reward_exchange.id;
		viewData.reward_exchange_name = httpData.reward_exchange.name;
		viewData.mea_coin = httpData.mea_coin;
		viewData.limited_exchange = httpData.limited_exchange;
		viewData.count_limited_exchange = httpData.count_limited_exchange;
		viewData.product_stock = httpData.product_stock;
		viewData.create_by = httpData.create_by;
		viewData.create_at = httpData.create_at;
		viewData.update_at = httpData.update_at;
		return viewData;
	}
}
