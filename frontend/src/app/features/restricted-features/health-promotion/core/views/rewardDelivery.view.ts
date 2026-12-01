import { formatDate } from "@shared/functions/date.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IRewardDelivery, IRewardType } from "../interfaces/http/IRewardDelivery";

export class RewardDeliveryViewModel extends ConcurrencyRequest {
	amount: number;
	amount_stock: number;
	description_th: string;
	id: number;
	mea_coin: number;
	name: string;
	picture: string;
	reward_type: IRewardType;
	reward_type_id: number;
	reward_type_name: string;
	running_no: string;
	status: string;
	treasury_status: number;
	update_at: string | Date;
	static mapFromHttpModel(httpData: IRewardDelivery): RewardDeliveryViewModel {
		const viewData = new RewardDeliveryViewModel();
		viewData.amount = httpData.amount;
		viewData.amount_stock = httpData.amount_stock;
		viewData.description_th = httpData.description_th;
		viewData.id = httpData.id;
		viewData.mea_coin = httpData.mea_coin;
		viewData.name = httpData.name;
		viewData.picture = httpData.picture;
		viewData.reward_type = httpData.reward_type;
		viewData.reward_type_id = httpData.reward_type.id;
		viewData.reward_type_name = httpData.reward_type.name;
		viewData.running_no = httpData.running_no;
		viewData.status = httpData.status;
		viewData.treasury_status = httpData.treasury_status;
		viewData.update_at = httpData.update_at ? formatDate(httpData.update_at) : "";
		return viewData;
	}
}
