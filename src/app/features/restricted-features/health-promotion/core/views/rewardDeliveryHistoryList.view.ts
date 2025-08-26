import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IDeliveryHistoryList, IDeliveryListItems, RewardsType } from "../interfaces/http/IDeliveryHistoryList";

export class rewardDeliveryHistoryViewModel extends ConcurrencyRequest {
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

	static mapFromHttpModel(httpData: IDeliveryHistoryList): rewardDeliveryHistoryViewModel {
		const viewData = new rewardDeliveryHistoryViewModel();
		viewData.county = httpData.county;
    viewData.address = httpData.address;
		viewData.county_id = httpData.county_id;
		viewData.create_at = httpData.create_at;
		viewData.create_by = httpData.create_by;
		viewData.id = httpData.id;
		viewData.number = httpData.number;
		viewData.receive_date = httpData.receive_date;
		viewData.rewards = httpData.rewards;
		viewData.status = httpData.status;
		viewData.update_at = httpData.update_at;
    viewData.items = httpData.items;
		return viewData;
	}
}
