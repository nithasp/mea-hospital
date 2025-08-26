import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IEmployeeListLogs } from "../interfaces/http/IEmployeeListLogs";

export class employeeListLogsViewModel extends ConcurrencyRequest {
	date: string;
	format: string;
	name: string;

	static mapFromHttpModel(httpData: IEmployeeListLogs): employeeListLogsViewModel {
		const viewData = new employeeListLogsViewModel();
		viewData.date = httpData.date;
		viewData.format = httpData.format;
		viewData.name = httpData.name;
		return viewData;
	}
}
