import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IFaq } from "../interfaces/http/IFaq";
import { IFaqPicture } from "../interfaces/http/IFaq";
import { convertDateFormatToStringFormat, convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

export class FaqViewModel extends ConcurrencyRequest {
	amount: number;
	detail: string;
	id: number;
	picture: IFaqPicture[];
	status: number;
	title: string;
  create_by: string;
	create_at: string;
	update_at: string;
	create_at_buddhist_format: string | null;
	update_at_buddhist_format: string | null;

	static mapFromHttpModel(httpData: IFaq): FaqViewModel {
		const viewData = new FaqViewModel();
		viewData.amount = httpData.amount;
		viewData.detail = httpData.detail;
		viewData.id = httpData.id;
		viewData.picture = httpData.picture;
		viewData.status = httpData.status;
		viewData.title = httpData.title;
    viewData.create_by = httpData.create_by;
    viewData.create_at = httpData.create_at;
		viewData.update_at = httpData.update_at;
		viewData.create_at_buddhist_format = convertDateTimeToBuddhistFormat(
			convertDateFormatToStringFormat(httpData.create_at, DAYJS_DATE_FORMAT_SLASH),
			DAYJS_DATE_FORMAT_SLASH
		);
		viewData.update_at_buddhist_format = convertDateTimeToBuddhistFormat(
			convertDateFormatToStringFormat(httpData.update_at, DAYJS_DATE_FORMAT_SLASH),
			DAYJS_DATE_FORMAT_SLASH
		);
		return viewData;
	}
}
