import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IClassRoom, IitemsFile, IQuizTitle, ISores } from "../interfaces/http/IClassRoom";
import { convertDateFormatToStringFormat, convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

export class classRoomViewModel extends ConcurrencyRequest {
	article_type_id: number;
	description: string;
	detail: string;
	create_at: string;
	create_by: string;
	end_date: string;
	end_publish_time: string;
	flag: number;
	id: number;
	items: IitemsFile[];
	link_video: string;
	mea_coin: number;
	picture: string;
	quiz_title: IQuizTitle[];
	scores: ISores[];
	start_date: string;
	start_publish_time: string;
	status: number;
	title: string;
	update_at: string;
	views: number;
	create_at_buddhist_format: string | null;
	update_at_buddhist_format: string | null;
	start_date_buddhist_format: string | null;
	end_date_buddhist_format: string | null;
  all_level: boolean;
  level: number[];
  level_name: string[];
	static mapFromHttpModel(httpData: IClassRoom): classRoomViewModel {
		const viewData = new classRoomViewModel();
		viewData.article_type_id = httpData.article_type_id;
		viewData.description = httpData.description;
		viewData.detail = httpData.detail;
		viewData.create_at = httpData.create_at;
		viewData.create_by = httpData.create_by;
		viewData.end_date = httpData.end_date;
		viewData.end_publish_time = httpData.end_publish_time;
		viewData.flag = httpData.flag;
		viewData.id = httpData.id;
		viewData.items = httpData.items;
		viewData.link_video = httpData.link_video;
		viewData.mea_coin = httpData.mea_coin;
		viewData.picture = httpData.picture;
		viewData.quiz_title = httpData.quiz_title;
		viewData.scores = httpData.scores;
		viewData.start_date = httpData.start_date;
		viewData.start_publish_time = httpData.start_publish_time;
		viewData.status = httpData.status;
		viewData.title = httpData.title;
		viewData.update_at = httpData.update_at;
		viewData.views = httpData.views;
		viewData.create_at_buddhist_format = convertDateTimeToBuddhistFormat(
			convertDateFormatToStringFormat(httpData.create_at, DAYJS_DATE_FORMAT_SLASH),
			DAYJS_DATE_FORMAT_SLASH
		);
		viewData.update_at_buddhist_format = convertDateTimeToBuddhistFormat(
			convertDateFormatToStringFormat(httpData.update_at, DAYJS_DATE_FORMAT_SLASH),
			DAYJS_DATE_FORMAT_SLASH
		);
		viewData.start_date_buddhist_format = `
    ${
			httpData.start_date === "01/01/0001" || httpData.start_date === ""
				? "-"
				: `${convertDateTimeToBuddhistFormat(
						convertDateFormatToStringFormat(httpData.start_date, DAYJS_DATE_FORMAT_SLASH),
						DAYJS_DATE_FORMAT_SLASH
				  )}  ${httpData.start_publish_time}`
		}
    `;
		viewData.end_date_buddhist_format =  `
    ${
			httpData.end_date === "01/01/0001" || httpData.end_date === ""
				? "-"
				: `${convertDateTimeToBuddhistFormat(
						convertDateFormatToStringFormat(httpData.end_date, DAYJS_DATE_FORMAT_SLASH),
						DAYJS_DATE_FORMAT_SLASH
				  )}  ${httpData.end_publish_time}`
		}
    `
    viewData.all_level = httpData.all_level;
    viewData.level = httpData.level.map((i: any) => i.id);
    viewData.level_name = httpData.level.map((i: any) => i.name);
		return viewData;
	}
}
