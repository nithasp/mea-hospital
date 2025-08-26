import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { RewardsDetailType } from "../interfaces/http/IDeliveryHistoryList";
import { IDeliveryList } from "../interfaces/http/IDeliveryList";

export class rewardDeliveryViewModel extends ConcurrencyRequest {
	delivery_number: string;
	employee_code: string;
	employee_division: string;
	employee_name: string;
	id: number;
	receive_date: string; // date

	rewards: RewardsDetailType;
	rewardsAmount: number;
	rewardsCode: string;
	rewardsId: number;
	rewardsName: string;
	rewardsTypeId: number;
	rewardsTypeName: string;

	send_date: string; // date
	send_to: string;
	sender: string;
	status: number;

	static mapFromHttpModel(httpData: IDeliveryList): rewardDeliveryViewModel {
		const viewData = new rewardDeliveryViewModel();

		viewData.delivery_number = httpData.delivery_number;
		viewData.employee_code = httpData.employee_code;
		viewData.employee_division = httpData.employee_division;
		viewData.employee_name = httpData.employee_name;
		viewData.id = httpData.id;
		viewData.receive_date = httpData.receive_date;

		viewData.rewards = httpData.rewards;
		viewData.rewardsAmount = httpData.rewards.amount;
		viewData.rewardsCode = httpData.rewards.code;
		viewData.rewardsId = httpData.rewards.id;
		viewData.rewardsName = httpData.rewards.name;
		viewData.rewardsTypeId = httpData.rewards.id;
		viewData.rewardsTypeName = httpData.rewards.type;

		viewData.send_date = httpData.send_date;
		viewData.send_to = httpData.send_to;
		viewData.sender = httpData.sender;
		viewData.status = httpData.status;
		return viewData;
	}
}
