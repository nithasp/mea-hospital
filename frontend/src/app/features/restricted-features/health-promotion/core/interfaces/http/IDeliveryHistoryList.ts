export interface IDeliveryHistoryList {
	county: string;
	address: string;
	county_id: number;
	create_at: string; // date
	create_by: string;
	id: number;
	number: string;
	receive_date: string; // date
	rewards: RewardsType[];
	status: number;
	update_at: string; // date
	items: IDeliveryListItems[];
}

export interface RewardsType {
	delivery_number: string;
	employee_code: string;
	employee_division: string;
	employee_name: string;
	id: number;
	receive_date: string; // date
	rewards: RewardsDetailType;
	send_date: string; // date
	send_to: string;
	sender: string;
	status: number;
}

export interface RewardsDetailType {
	amount: number;
	code: string;
	id: number;
	name: string;
	type: string;
}
export interface RewardsTypeType {
	id: number;
	name: string;
}

export interface IDeliveryListItems {
	delivery_number: string;
	employee_code: string;
	employee_division: string;
	employee_name: string;
	id: number;
	receive_date: string;
	rewards: IDeliveryListItemsRewards;
	send_date: string;
	send_to: string;
	sender: string;
	status: number;
}

export interface IDeliveryListItemsRewards {
	amount: number;
	code: string;
	id: number;
	name: string;
	type: string;
}
