import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { ISuggestionRegister } from "../../interfaces/http/ISuggestionRegister";

export class SuggestionRegisterViewModel extends ConcurrencyRequest {
	suggestion_date: string;
	suggestion_type: number;
	amount: number;
	detail: string;
	static mapFromHttpModel(httpData: ISuggestionRegister): SuggestionRegisterViewModel {
		const viewData = new SuggestionRegisterViewModel();

		viewData.suggestion_date = httpData.suggestion_date;
		viewData.suggestion_type = httpData.suggestion_type;
		viewData.amount = httpData.amount;
		viewData.detail = httpData.detail;

		return viewData;
	}
}
