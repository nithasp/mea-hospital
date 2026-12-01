import { formatDate } from "@shared/functions/date.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IHealthSeasonList } from "../interfaces/http/IHealthSeasonList";
import { convertDateFormatToStringFormat, convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

export class HealthSeasonListViewModel extends ConcurrencyRequest {
	average_mission: number;
	end_date: Date | string;
	id: number;
	picture: string;
	season_type: number;
	season_type_th: string;
	start_date: Date | string;
	status: number;
	//status_name: string;
	total_person_team: number;
	update_at: Date | string;
	create_at: Date | string;
	title: string;
	amount: number;
	create_by: string;
  start_publish_time: string;
  end_publish_time: string;
	create_at_buddhist_format: string | null;
	update_at_buddhist_format: string | null;
	start_date_buddhist_format: string | null;
	end_date_buddhist_format: string | null;
	static mapFromHttpModel(httpData: IHealthSeasonList): HealthSeasonListViewModel {
		const viewData = new HealthSeasonListViewModel();
		viewData.average_mission = httpData.average_mission;
    viewData.start_date = httpData.start_date ?? formatDate(httpData.start_date);
		viewData.end_date = httpData.end_date ?? formatDate(httpData.end_date);
		viewData.id = httpData.id;
		viewData.picture = httpData.picture;
		viewData.season_type = httpData.season_type.id;
		viewData.season_type_th = httpData.season_type.name;
		viewData.status = httpData.status;
		//viewData.status_name = httpData.status.StatusTh;
		viewData.total_person_team = httpData.total_person_team;
		viewData.update_at = httpData.update_at ?? formatDate(httpData.update_at);
		viewData.create_at = httpData.create_at ?? formatDate(httpData.create_at);
		viewData.title = httpData.title;
		viewData.amount = httpData.amount;
		viewData.create_by = httpData.create_by;
    
    viewData.create_at_buddhist_format = convertDateTimeToBuddhistFormat(convertDateFormatToStringFormat(httpData.create_at, DAYJS_DATE_FORMAT_SLASH), DAYJS_DATE_FORMAT_SLASH);
    viewData.update_at_buddhist_format = convertDateTimeToBuddhistFormat(convertDateFormatToStringFormat(httpData.update_at, DAYJS_DATE_FORMAT_SLASH), DAYJS_DATE_FORMAT_SLASH);
    viewData.start_date_buddhist_format = `${convertDateTimeToBuddhistFormat(convertDateFormatToStringFormat(httpData.start_date, DAYJS_DATE_FORMAT_SLASH), DAYJS_DATE_FORMAT_SLASH)} ${httpData.start_publish_time}`;
    viewData.end_date_buddhist_format = `${convertDateTimeToBuddhistFormat(convertDateFormatToStringFormat(httpData.end_date, DAYJS_DATE_FORMAT_SLASH), DAYJS_DATE_FORMAT_SLASH)} ${httpData.end_publish_time}`;
		return viewData;

	}
}