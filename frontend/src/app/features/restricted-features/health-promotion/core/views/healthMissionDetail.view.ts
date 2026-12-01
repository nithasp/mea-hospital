import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IHealthComunity } from "../interfaces/http/IHealthComunity";
import { IBusinessType, IMissionCondition } from "../interfaces/http/IHealthMissionList";
import { IMissionRewardType } from "../interfaces/http/IMissionRewardType";
import { IStatus } from "../interfaces/http/IStatus";

export class HealthMissionDetailViewModel extends ConcurrencyRequest {
	amount: string | number;
	amount_coin: number;
	business_type: IBusinessType;
	create_by: string;
	create_date: string | Date;
	detail: string;
	id: number;
	mission_condition: IMissionCondition;
	picture: string | number;
	status: IStatus;
	title: string;
	type_reward: IMissionRewardType;
	update_at: string | Date;
	static mapFromHttpModel(httpData: IHealthComunity): HealthMissionDetailViewModel {
		const viewData = new HealthMissionDetailViewModel();
		viewData.amount = httpData.amount;
		viewData.amount_coin = httpData.amount_coin;
		viewData.business_type = httpData.business_type;
		viewData.create_by = httpData.create_by;
		viewData.create_date = httpData.create_date;
		viewData.detail = httpData.detail;
		viewData.id = httpData.id;
		viewData.mission_condition = httpData.mission_condition;
		viewData.picture = httpData.picture;
		viewData.status = httpData.status;
		viewData.title = httpData.title;
		viewData.type_reward = httpData.type_reward;
		viewData.update_at = httpData.update_at;
		return viewData;
	}
}
