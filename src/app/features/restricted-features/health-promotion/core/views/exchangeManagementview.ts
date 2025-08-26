import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IExchangeManagement } from "../interfaces/http/IExchangeManagement";
import { convertDateFormatToStringFormat, convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

export class ExchangeManagementListModel extends ConcurrencyRequest {
	amount_health_score: number;
	amount_mea_coin: number;
	id: number;
	status: number;
	title: string;
	update_at: string;
  update_at_buddhist_format: string | null;

	static mapFromHttpModel(httpData: IExchangeManagement): ExchangeManagementListModel {
		const viewData = new ExchangeManagementListModel();
		viewData.amount_health_score = httpData.amount_health_score;
		viewData.amount_mea_coin = httpData.amount_mea_coin;
		viewData.id = httpData.id;
		viewData.status = httpData.status;
		viewData.title = httpData.title;
    viewData.update_at = httpData.update_at;
    viewData.update_at_buddhist_format = convertDateTimeToBuddhistFormat(convertDateFormatToStringFormat(httpData.update_at, DAYJS_DATE_FORMAT_SLASH), DAYJS_DATE_FORMAT_SLASH);
		return viewData;
	}
}
