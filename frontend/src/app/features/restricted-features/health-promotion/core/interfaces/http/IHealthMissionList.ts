import { IMissionRewardType } from "./IMissionRewardType";
import { IStatus } from "./IStatus";

export interface IHealthMissionList {
	amount: string;
	amount_coin: number;
	business_type: IBusinessType;
	create_by: string;
	create_date: Date | string;
	detail: string;
	id: number;
	mission_condition: IMissionCondition;
	picture: string;
	status: IStatus;
	title: string;
	type_reward: IMissionRewardType;
	update_at: Date | string;
}

export interface IBusinessType {
	id: number;
	type: string;
}

export interface IMissionCondition {
	counting_unit: string;
	id: number;
	name: string;
}

export interface Status {
	id: number;
	name: string;
}
