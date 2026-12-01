import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import {
	IHealthRewardDetail,
	ProductStockType,
	RewardExchangeType,
	RewardTypeType,
	StocksType
} from "../interfaces/http/IHealthReward";

export class HealthRewardDetailViewModel extends ConcurrencyRequest {
	id: number;
	product_code: string;
	product_name: string;
	amount: number;
	status: number; // 1=ใช้งาน 2=ไม่ใช้งาน
	detail: string;
	mea_coin: number;
	image_id: number;
	limited_exchange: boolean;
	count_limited_exchange: number;
	picture: string; // link url
	total_product: number;
	product_stock: ProductStockType[];

	reward_exchange: RewardExchangeType;
	reward_exchange_id: RewardExchangeType["id"];
	reward_exchange_name: RewardExchangeType["name"];

	reward_type: RewardTypeType;
	reward_type_id: RewardTypeType["id"];
	reward_type_name: RewardTypeType["name"];

	stocks: StocksType[];
	create_by: string;
	create_at: string | Date; // date
	update_at: string | Date; //date

	static mapFromHttpModel(httpData: IHealthRewardDetail): HealthRewardDetailViewModel {
		const viewData = new HealthRewardDetailViewModel();
		viewData.id = httpData.id;
		viewData.product_code = httpData.product_code;
		viewData.product_name = httpData.product_name;
		viewData.amount = httpData.amount;
		viewData.status = httpData.status;
		viewData.detail = httpData.detail;
		viewData.mea_coin = httpData.mea_coin;
		viewData.image_id = httpData.image_id;
		viewData.limited_exchange = httpData.limited_exchange;
		viewData.count_limited_exchange = httpData.count_limited_exchange;
		viewData.picture = httpData.picture;
		viewData.total_product = httpData.total_product;
		viewData.product_stock = httpData.product_stock;

		viewData.reward_exchange = httpData.reward_exchange;
		viewData.reward_exchange_id = httpData.reward_exchange.id;
		viewData.reward_exchange_name = httpData.reward_exchange.name;

		viewData.reward_type = httpData.reward_type;
		viewData.reward_type_id = httpData.reward_type.id;
		viewData.reward_type_name = httpData.reward_type.name;

		viewData.stocks = httpData.stocks;
		viewData.create_by = httpData.create_by;
		viewData.create_at = httpData.create_at;
		viewData.update_at = httpData.update_at;
		return viewData;
	}
}
