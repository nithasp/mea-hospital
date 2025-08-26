import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IManageUsersList } from "../interfaces/http/ISetting";

export class ManageUsersListModel extends ConcurrencyRequest {
	county: string;
	employee_code: string;
	employee_name: string;
	id: number;
	status: number;
	status_id: number;

	static mapFromHttpModel(httpData: IManageUsersList): ManageUsersListModel {
		const viewData = new ManageUsersListModel();
		viewData.county = httpData.county;
		viewData.employee_code = httpData.employee_code;
		viewData.employee_name = httpData.employee_name;
		viewData.id = httpData.id;
		viewData.status = httpData.status_id;
		viewData.status_id = httpData.status_id;
		return viewData;
	}
}
