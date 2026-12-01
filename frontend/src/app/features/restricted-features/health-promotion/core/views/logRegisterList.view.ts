import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { ILogRegisterList } from "../interfaces/http/ILogRegisterList";

export class LogRegisterListViewModel extends ConcurrencyRequest {
	index: number;
	division: string;
	employee_id: string;
	healthy_score: string | number;
	id: number;
	name: string;
	rating: number;
	static mapFromHttpModel(httpData: ILogRegisterList): LogRegisterListViewModel {
		const viewData = new LogRegisterListViewModel();
		viewData.index = httpData.index;
		viewData.division = httpData.division;
		viewData.employee_id = httpData.employee_id;
		viewData.healthy_score = httpData.healthy_score;
		viewData.id = httpData.id;
		viewData.name = httpData.name;
		viewData.rating = httpData.rating;
		return viewData;
	}
}
