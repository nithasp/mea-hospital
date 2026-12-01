import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IEmployeeInfo } from "../interfaces/http/IEmployee";
import { formatThaiCitizenID } from "@shared/functions";

export class EmployeeInfoViewModel extends ConcurrencyRequest {
	citizen_id: string;
	department: string;
	division: string;
	employee_code: string;
	healthy_score: number;
	id: number;
	name: string;
	phone: string;
	sex: string;

	static mapFromHttpModel(httpData: IEmployeeInfo): EmployeeInfoViewModel {
		const viewData = new EmployeeInfoViewModel();

    viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.department = httpData.department;
		viewData.division = httpData.division;
		viewData.employee_code = httpData.employee_code;
		viewData.healthy_score = httpData.healthy_score;
		viewData.id = httpData.id;
		viewData.name = httpData.name;
		viewData.phone = httpData.phone;
		viewData.sex = httpData.sex;

		return viewData;
	}
}
