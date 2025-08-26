import { FormControl } from "@angular/forms";

import { EmployeeViewModel } from "../../views/employee.view";

interface IEmployeeForm {
	address_th: FormControl<string | null> | string;
	age: FormControl<number | null> | number;
	birthday: FormControl<string | null> | string;
	branch_th: FormControl<string | null> | string;
	citizen_id: FormControl<string | null> | string;
	department_th: FormControl<string | null> | string;
	discipline_th: FormControl<string | null> | string;
	division_th: FormControl<string | null> | string;	 
	ethnicity_th: FormControl<string | null> | string;
	id: FormControl<number | null> | number;
	identification_number: FormControl<string | null> | string;
	marital_status_th: FormControl<string | null> | string;
  mea_coin: FormControl<number | null> | number;
	mobile: FormControl<string | null> | string;
	name_th: FormControl<string | null> | string;
	nationality_th: FormControl<string | null> | string;
  picture: FormControl<string | null> | string;
	position_th: FormControl<string | null> | string;
	religion_th: FormControl<string | null> | string;
	section_th: FormControl<string | null> | string;
	sex_th: FormControl<string | null> | string;
	work_period: FormControl<string | null> | string;
	working_status_th: FormControl<string | null> | string;
}

export class EmployeeForm implements IEmployeeForm {
	address_th = new FormControl<string>("");
	age = new FormControl<number>(0);
	birthday = new FormControl<string>("");
	branch_th = new FormControl<string>("");
	citizen_id = new FormControl<string>("");
	department_th = new FormControl<string>("");
	discipline_th = new FormControl<string>("");
	division_th = new FormControl<string>("");
	ethnicity_th = new FormControl<string>("");
	id = new FormControl<number>(0);
	identification_number = new FormControl<string>("");
	marital_status_th = new FormControl<string>("");
  mea_coin = new FormControl<number>(0);
	mobile = new FormControl<string>("");
	name_th = new FormControl<string>("");
	nationality_th = new FormControl<string>("");
  picture = new FormControl<string>("");
	position_th = new FormControl<string>("");
	religion_th = new FormControl<string>("");
	section_th = new FormControl<string>("");
	sex_th = new FormControl<string>("");
	work_period = new FormControl<string>("");
	working_status_th = new FormControl<string>("");
}

export class EmployeeFormModel implements IEmployeeForm {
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
	static mapFromViewModel(viewData: EmployeeViewModel): EmployeeFormModel {
		const formData = new EmployeeFormModel();
		viewData.address_th = formData.address_th;
		viewData.age = formData.age;
		viewData.birthday = formData.birthday;
		viewData.branch_th = formData.branch_th;
		viewData.citizen_id = formData.citizen_id;
		viewData.department_th = formData.department_th;
		viewData.discipline_th = formData.discipline_th;
		viewData.division_th = formData.division_th;
		viewData.ethnicity_th = formData.ethnicity_th;
		viewData.id = formData.id ? formData.id : 0;
		viewData.identification_number = formData.identification_number;
		viewData.marital_status_th = formData.marital_status_th;
		viewData.mobile = formData.mobile;
		viewData.name_th = formData.name_th;
		viewData.nationality_th = formData.nationality_th;
		viewData.position_th = formData.position_th;
		viewData.religion_th = formData.religion_th;
		viewData.section_th = formData.section_th;
		viewData.sex_th = formData.sex_th;
		viewData.work_period = formData.work_period;
		viewData.working_status_th = formData.working_status_th;

		return formData;
	}
}
