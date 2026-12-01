export interface IRewardDelivery {
	amount: number;
	amount_stock: number;
	description_th: string;
	id: number;
	mea_coin: number;
	name: string;
	picture: string;
	reward_type: IRewardType;
	running_no: string;
	status: string;
	treasury_status: number;
	update_at: string | Date;
}

export interface IRewardType {
	id: number;
	name: string;
}
