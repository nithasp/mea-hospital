import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IRightWithdrawn } from "../interfaces/http/IRightWithdrawn";

export class RightWithdrawnViewModel extends ConcurrencyRequest {
	right_now: number;
	right_old: number;
	withdrawn_fund_now: number;
	withdrawn_fund_old: number;
	year_now: number;
	year_old: number;

	static mapFromHttpModel(httpData: IRightWithdrawn): RightWithdrawnViewModel {
		const viewData = new RightWithdrawnViewModel();
		// opd in work and opd out work
		viewData.right_now = httpData.right_now;
		viewData.right_old = httpData.right_old;
		viewData.withdrawn_fund_now = httpData.withdrawn_fund_now;
		viewData.withdrawn_fund_old = httpData.withdrawn_fund_old;
		viewData.year_now = httpData.year_now;
		viewData.year_old = httpData.year_old;

		return viewData;
	}
}
