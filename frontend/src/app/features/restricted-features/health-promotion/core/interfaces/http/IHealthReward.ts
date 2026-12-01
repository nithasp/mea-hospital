export interface IHealthReward {
	id: number;
	product_code: string;
	product_name: string;
	amount: number;
	status: number; // 1=ใช้งาน 2=ไม่ใช้งาน
	detail: string;
	image_id: number;
	reward_type: RewardTypeType; // 1=สิ่งของ 2=เงินสด
	reward_exchange: RewardExchangeType; // 1=แลก MEA Coin 2=เฉพาะซีซัน
	mea_coin: number;
	limited_exchange: boolean;
	count_limited_exchange: number;
	product_stock: ProductStockType[];

	picture: string;
	stocks: StocksType[];
	total_product: number;

	// TODO: missing keys
	create_by: string;
	create_at: string; // date
	update_at: string; //date
}

export interface ProductStockType {
	id: number;
	total: number;
}

export interface IHealthRewardDetail {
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
	reward_type: RewardTypeType;
	stocks: StocksType[];
	create_by: string;
	create_at: string; // date
	update_at: string; //date
}

export interface RewardExchangeType {
	id: number;
	name: string;
}
export interface RewardTypeType {
	id: number;
	name: string;
}
export interface StocksType {
	id: number;
	amount: number;
	create_at: string; // date
	create_by: string;
}
