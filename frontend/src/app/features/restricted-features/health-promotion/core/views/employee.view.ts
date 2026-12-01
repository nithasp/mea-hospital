import { formatThaiCitizenID } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IEmployee } from "../interfaces/http/IEmployee";

export class EmployeeViewModel extends ConcurrencyRequest {
	address_th: string
  age: number
  birthday: string
  branch_th: string
  citizen_id: string
  department_th: string
  discipline_th: string
  division_th: string
  ethnicity_th: string
  id: number
  identification_number: string
  marital_status_th: string
  mea_coin: number
  mobile: string
  name_th: string
  nationality_th: string
  picture: string
  position_th: string
  religion_th: string
  section_th: string
  sex_th: string
  work_period: string
  working_status_th: string

	static mapFromHttpModel(httpData: IEmployee): EmployeeViewModel {
		const viewData = new EmployeeViewModel();

		viewData.address_th = httpData.address_th;
		viewData.age = httpData.age;
		viewData.birthday = httpData.birthday;
		viewData.branch_th = httpData.branch_th;
		viewData.citizen_id = httpData.citizen_id ? formatThaiCitizenID(httpData.citizen_id) : httpData.citizen_id;
		viewData.department_th = httpData.department_th;
		viewData.discipline_th = httpData.discipline_th;
		viewData.division_th = httpData.division_th;
		viewData.ethnicity_th = httpData.ethnicity_th;
		viewData.id = httpData.id ? httpData.id : 0;
		viewData.identification_number = httpData.identification_number;
		viewData.marital_status_th = httpData.marital_status_th;
		viewData.mobile = httpData.mobile;
		viewData.name_th = httpData.name_th;
		viewData.nationality_th = httpData.nationality_th;
		viewData.position_th = httpData.position_th;
		viewData.religion_th = httpData.religion_th;
		viewData.section_th = httpData.section_th;
		viewData.sex_th = httpData.sex_th;
		viewData.work_period = httpData.work_period;
		viewData.working_status_th = httpData.working_status_th;

		return viewData;
	}
}
