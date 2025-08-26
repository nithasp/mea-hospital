import { FormControl, Validators } from "@angular/forms";

import { ProductStockType, StocksType } from "../../interfaces/http/IHealthReward";
import { HealthRewardDetailViewModel } from "../../views/healthRewardDetail.view";

interface IRewardForm {
	id: FormControl<number | null> | number | null;
	product_code: FormControl<string | null> | string | null;
	product_name: FormControl<string | null> | string | null;
	amount: FormControl<number | null> | number | null;
	status: FormControl<number | null> | number | null;
	detail: FormControl<string | null> | string | null;
	image_id: FormControl<number | null> | number | null;
	reward_type_id: FormControl<number | null> | number | null;
	reward_type_name: FormControl<string | null> | string | null;
	reward_exchange_id: FormControl<number | null> | number | null;
	reward_exchange_name: FormControl<string | null> | string | null;
	mea_coin: FormControl<number | null> | number | null;
	limited_exchange: FormControl<boolean | null> | boolean | null;
	count_limited_exchange: FormControl<number | null> | number | null;
	product_stock: FormControl<ProductStockType[] | null> | ProductStockType[] | null;
}

export class RewardForm implements IRewardForm {
	id = new FormControl<number | null>(null);

	product_code = new FormControl<string | null>(null);
	product_name = new FormControl<string | null>(null, { validators: [Validators.required] });
	amount = new FormControl<number | null>(null, { validators: [Validators.required] });
	status = new FormControl<number | null>(null, { validators: [Validators.required] });
	detail = new FormControl<string | null>(null);
	image_id = new FormControl<number | null>(null);
	reward_type_id = new FormControl<number | null>(null, { validators: [Validators.required] });
	reward_type_name = new FormControl<string | null>(null);
	reward_exchange_id = new FormControl<number | null>(null, { validators: [Validators.required] });
	reward_exchange_name = new FormControl<string | null>(null);
	mea_coin = new FormControl<number | null>(null, { validators: [Validators.required] });
	limited_exchange = new FormControl<boolean | null>(null);
	count_limited_exchange = new FormControl<number | null>(null);
	product_stock = new FormControl<ProductStockType[] | null>(null);
}

export class RewardFormModel implements IRewardForm {
	id: number;
	product_code: string;
	product_name: string;
	amount: number;
	status: number; // 1=ใช้งาน 2=ไม่ใช้งาน
	detail: string;
	image_id: number;

	// reward_type: number; // 1=สิ่งของ 2=เงินสด
	// reward_exchange: number; // 1=แลก MEA Coin 2=เฉพาะซีซัน
	// reward_type: RewardTypeType; // 1=สิ่งของ 2=เงินสด
	reward_type_id: number;
	reward_type_name: string;
	// reward_exchange: RewardExchangeType; // 1=แลก MEA Coin 2=เฉพาะซีซัน
	reward_exchange_id: number;
	reward_exchange_name: string;

	mea_coin: number;
	limited_exchange: boolean;
	count_limited_exchange: number;
	product_stock: ProductStockType[];

	static mapFromViewModel(viewData: HealthRewardDetailViewModel): RewardFormModel {
		const formData = new RewardFormModel();
		formData.id = viewData.id;
		formData.product_code = viewData.product_code;
		formData.product_name = viewData.product_name;
		formData.amount = viewData.amount;
		formData.status = viewData.status;
		formData.detail = viewData.detail;
		formData.image_id = viewData.image_id;
		// formData.reward_type = viewData.reward_type;
		formData.reward_type_id = viewData.reward_type.id;
		formData.reward_type_name = viewData.reward_type.name;
		// formData.reward_exchange = viewData.reward_exchange;
		formData.reward_exchange_id = viewData.reward_exchange.id;
		formData.reward_exchange_name = viewData.reward_exchange.name;
		formData.mea_coin = viewData.mea_coin;
		formData.limited_exchange = viewData.limited_exchange;
		formData.count_limited_exchange = viewData.count_limited_exchange;
		formData.product_stock = viewData.product_stock;

		return formData;
	}
}

interface IRewardStockForm {
	id: FormControl<number | null> | number | null;
	amount: FormControl<number | null> | number | null;
	create_at: FormControl<string | null> | string | null;
	create_by: FormControl<string | null> | string | null;
}
export class RewardStockForm implements IRewardStockForm {
	id = new FormControl<number | null>(null);
	amount = new FormControl<number | null>(null, { validators: [Validators.required] });
	create_at = new FormControl<string | null>(null);
	create_by = new FormControl<string | null>(null);
}

export class RewardStockFormModel implements IRewardStockForm {
	id: number;
	amount: number;
	create_at: string;
	create_by: string;

	static mapFromViewModel(viewData: StocksType): RewardStockFormModel {
		const formData = new RewardStockFormModel();
		formData.id = viewData.id;
		formData.amount = viewData.amount;
		formData.create_at = viewData.create_at;
		formData.create_by = viewData.create_by;
		return formData;
	}
}
