import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IEmployee } from "../../interfaces/http/IEmployee";

export class EmployeeViewModel extends ConcurrencyRequest {
	address: string;
	age: string;
	birthday: string;
	branch: string;
	citizen_id: string;
	code: string;
	department: string;
	discipline: string;
	division: string;
  division_id: string | number;
	divisionId: number;
	employee_id: number;
	employee_code: string;
	ethnicity: string;
	id: number;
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

		viewData.address = httpData.address;
		viewData.age = httpData.age;
		viewData.birthday = httpData.birthday;
		viewData.branch = httpData.branch;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.code = httpData.code;
		viewData.department = httpData.department;
		viewData.discipline = httpData.discipline;
		viewData.division = httpData.division;
    viewData.division_id = Number(httpData.division_id);
		viewData.divisionId = httpData.divisionId;
		viewData.employee_id = httpData.employee_id;
		viewData.employee_code = httpData.employee_code;
		viewData.ethnicity = httpData.ethnicity;
		viewData.id = httpData.id ? httpData.id : 0;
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