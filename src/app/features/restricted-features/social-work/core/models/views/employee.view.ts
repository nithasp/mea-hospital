import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IEmployee } from "../../interfaces/http/IEmployee";

export class EmployeeViewModel extends ConcurrencyRequest {
	code?: string;
	id?: number;
	address: string;
	age: string;
	birthday: string;
	branch: string;
	citizen_id: string;
	department: string;
	discipline: string;
	division: string;
	divisionId: number;
	employee_id: string;
	employee_code: string;
	ethnicity: string;
	identification_number: string;
	marital_status: string;
	mobile: string;
	name: string;
	nationality: string;
	position: string;
	religion: string;
	section: string;
	sex: string;
	work_period: string;
	working_status: string;

	static mapFromHttpModel(httpData: IEmployee): EmployeeViewModel {
		const viewData = new EmployeeViewModel();

		viewData.code = httpData.code;
		viewData.id = httpData.id;
		viewData.address = httpData.address;
		viewData.age = httpData.age;
		viewData.birthday = httpData.birthday;
		viewData.branch = httpData.branch;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.department = httpData.department;
		viewData.discipline = httpData.discipline;
		viewData.division = httpData.division;
		viewData.divisionId = httpData.divisionId;
		viewData.employee_id = httpData.employee_id?.toString();
		viewData.employee_code = httpData.employee_code;
		viewData.ethnicity = httpData.ethnicity;
		viewData.identification_number = httpData.identification_number;
		viewData.marital_status = httpData.marital_status;
		viewData.mobile = httpData.mobile;
		viewData.name = httpData.name;
		viewData.nationality = httpData.nationality;
		viewData.position = httpData.position;
		viewData.religion = httpData.religion;
		viewData.section = httpData.section;
		viewData.sex = httpData.sex;
		viewData.work_period = httpData.work_period;
		viewData.working_status = httpData.working_status;

		return viewData;
	}
}
