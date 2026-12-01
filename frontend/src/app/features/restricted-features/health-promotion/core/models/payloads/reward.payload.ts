import { ProductStockType, StocksType } from "../../interfaces/http/IHealthReward";
import { HealthRewardDetailViewModel } from "../../views/healthRewardDetail.view";
import { RewardFormModel } from "../forms/reward.form";

export class AddRedeemRewardPayload {
	county_id: number;
	rewards: number[];

	static map(county_id: number, rewards: number[]): AddRedeemRewardPayload {
		const payload = new AddRedeemRewardPayload();
		payload.county_id = county_id;
		payload.rewards = rewards;
		return payload;
	}
}

export class AddHealthRewardPayload {
	product_code: string;
	product_name: string;
	amount: number;
	status: number; // 1=ใช้งาน 2=ไม่ใช้งาน
	detail: string;
	image_id: number;
	reward_type: number; // 1=สิ่งของ 2=เงินสด
	reward_exchange: number; // 1=แลก MEA Coin 2=เฉพาะซีซัน
	mea_coin: number;
	limited_exchange: boolean;
	count_limited_exchange: number;
	product_stock: Pick<ProductStockType, "total">[];

	static mapFromFormModel(formData: RewardFormModel): AddHealthRewardPayload {
		const payload = new AddHealthRewardPayload();
		payload.product_code = formData.product_code;
		payload.product_name = formData.product_name;
		payload.amount = formData.amount;
		payload.status = formData.status;
		payload.detail = formData.detail;
		payload.image_id = formData.image_id;
		payload.reward_type = formData.reward_type_id;
		payload.reward_exchange = formData.reward_exchange_id;
		payload.mea_coin = formData.mea_coin;
		payload.limited_exchange = formData.limited_exchange;
		payload.count_limited_exchange = formData.count_limited_exchange;
		// payload.product_stock = formData.product_stock;

		return payload;
	}

	mapProductStock(productStockData: StocksType[]) {
		this.product_stock = productStockData.map(item => {
			return { id: undefined, total: item.amount };
		});
	}
}

export class EditHealthRewardPayload {
	id: number;
	product_code: string;
	product_name: string;
	amount: number;
	status: number; // 1=ใช้งาน 2=ไม่ใช้งาน
	detail: string;
	image_id: number;
	reward_type: number; // 1=สิ่งของ 2=เงินสด
	reward_exchange: number; // 1=แลก MEA Coin 2=เฉพาะซีซัน
	mea_coin: number;
	limited_exchange: boolean;
	count_limited_exchange: number;
	product_stock: ProductStockType[];

	static mapFromFormModel(formData: RewardFormModel): EditHealthRewardPayload {
		const payload = new EditHealthRewardPayload();
		payload.id = formData.id;
		payload.product_code = formData.product_code;
		payload.product_name = formData.product_name;
		payload.amount = formData.amount;
		payload.status = formData.status;
		payload.detail = formData.detail;
		payload.image_id = formData.image_id;
		payload.reward_type = formData.reward_type_id;
		payload.reward_exchange = formData.reward_exchange_id;
		payload.mea_coin = formData.mea_coin;
		payload.limited_exchange = formData.limited_exchange;
		payload.count_limited_exchange = formData.count_limited_exchange;
		// payload.product_stock = formData.product_stock;

		return payload;
	}

	static mapFromViewModel(viewData: HealthRewardDetailViewModel): EditHealthRewardPayload {
		const payload = new EditHealthRewardPayload();
		payload.id = viewData.id;
		payload.product_code = viewData.product_code;
		payload.product_name = viewData.product_name;
		payload.amount = viewData.amount;
		payload.status = viewData.status;
		payload.detail = viewData.detail;
		payload.image_id = viewData.image_id;
		payload.reward_type = viewData.reward_type_id;
		payload.reward_exchange = viewData.reward_exchange_id;
		payload.mea_coin = viewData.mea_coin;
		payload.limited_exchange = viewData.limited_exchange;
		payload.count_limited_exchange = viewData.count_limited_exchange;
		payload.product_stock = viewData.product_stock;

		return payload;
	}

	mapProductStock(productStockData: StocksType[]) {
		this.product_stock = productStockData.map(item => {
			return { id: item.id, total: item.amount };
		});
	}
}
