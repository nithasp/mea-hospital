import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IBusinessType, IHealthMissionList, IMissionCondition } from "../interfaces/http/IHealthMissionList";
import { IMissionRewardType } from "../interfaces/http/IMissionRewardType";
import { IStatus } from "../interfaces/http/IStatus";
import { convertDateFormatToStringFormat, convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

export class HealthMissionListViewModel extends ConcurrencyRequest {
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
	status_id: number;
	status_name: string;
	title: string;
	type_reward: IMissionRewardType;
	update_at: Date | string;
  create_date_buddhist_format: string | null;
  update_at_buddhist_format: string | null;
	static mapFromHttpModel(httpData: IHealthMissionList): HealthMissionListViewModel {
		const viewData = new HealthMissionListViewModel();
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
		viewData.status_id = httpData.status.id;
		viewData.status_name = httpData.status.status;
		viewData.title = httpData.title;
		viewData.type_reward = httpData.type_reward;
		viewData.update_at = httpData.update_at;
    viewData.create_date_buddhist_format = convertDateTimeToBuddhistFormat(convertDateFormatToStringFormat(httpData.create_date, DAYJS_DATE_FORMAT_SLASH), DAYJS_DATE_FORMAT_SLASH);
    viewData.update_at_buddhist_format = convertDateTimeToBuddhistFormat(convertDateFormatToStringFormat(httpData.update_at, DAYJS_DATE_FORMAT_SLASH), DAYJS_DATE_FORMAT_SLASH);
		return viewData;
	}
}
