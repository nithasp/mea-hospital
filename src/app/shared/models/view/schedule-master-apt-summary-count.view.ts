import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IScheduleMasterAptSummaryCount } from "../interfaces/http/IScheduleMasterAptSummaryCount";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class ScheduleMasterAptSummaryCountViewModel {
  total: number;
  confirmed: number;
  cancelled: number;

	static mapFromHttpModel(httpData: IScheduleMasterAptSummaryCount): ScheduleMasterAptSummaryCountViewModel {
		const viewData = new ScheduleMasterAptSummaryCountViewModel();

    viewData.total = httpData.Total;
    viewData.confirmed = httpData.Confirmed;
    viewData.cancelled = httpData.Cancelled;

		return viewData;
	}
}
