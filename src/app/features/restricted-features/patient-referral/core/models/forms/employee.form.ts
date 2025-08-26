import { FormControl } from "@angular/forms";

import { EmployeeViewModel } from "../views/employee.view";

interface IEmployeeForm {
	address: FormControl<string | null> | string;
	age: FormControl<string | null> | string;
	birthday: FormControl<string | null> | string;
	branch: FormControl<string | null> | string;
	citizen_id: FormControl<string | null> | string;
	code: FormControl<string | null> | string;
	department: FormControl<string | null> | string;
	discipline: FormControl<string | null> | string;
	division: FormControl<string | null> | string;
	divisionId: FormControl<number | null> | number;
	ethnicity: FormControl<string | null> | string;
	id: FormControl<number | null> | number;
	identification_number: FormControl<string | null> | string;
	marital_status: FormControl<string | null> | string;
	mobile: FormControl<string | null> | string;
	name: FormControl<string | null> | string;
	nationality: FormControl<string | null> | string;
	position: FormControl<string | null> | string;
	religion: FormControl<string | null> | string;
	section: FormControl<string | null> | string;
	sex: FormControl<string | null> | string;
	work_period: FormControl<string | null> | string;
	working_status: FormControl<string | null> | string;
}

export class EmployeeForm implements IEmployeeForm {
	address = new FormControl<string>("");
	age = new FormControl<string>("");
	birthday = new FormControl<string>("");
	branch = new FormControl<string>("");
	citizen_id = new FormControl<string>("");
	department = new FormControl<string>("");
	discipline = new FormControl<string>("");
	division = new FormControl<string>("");
	divisionId = new FormControl<number>(0);
	code = new FormControl<string>("");
	ethnicity = new FormControl<string>("");
	id = new FormControl<number>(0);
	identification_number = new FormControl<string>("");
	marital_status = new FormControl<string>("");
	mobile = new FormControl<string>("");
	name = new FormControl<string>("");
	nationality = new FormControl<string>("");
	position = new FormControl<string>("");
	religion = new FormControl<string>("");
	section = new FormControl<string>("");
	sex = new FormControl<string>("");
	work_period = new FormControl<string>("");
	working_status = new FormControl<string>("");
}

export class EmployeeFormModel implements IEmployeeForm {
	address: string;
	age: string;
	birthday: string;
	branch: string;
	citizen_id: string;
	code: string;
	department: string;
	discipline: string;
	division: string;
	divisionId: number;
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
	static mapFromViewModel(viewData: EmployeeViewModel): EmployeeFormModel {
		const formData = new EmployeeFormModel();

		viewData.address = formData.address;
		viewData.age = formData.age;
		viewData.birthday = formData.birthday;
		viewData.branch = formData.branch;
		viewData.citizen_id = formData.citizen_id;
		viewData.code = formData.code;
		viewData.department = formData.department;
		viewData.discipline = formData.discipline;
		viewData.division = formData.division;
		viewData.divisionId = formData.divisionId;
		viewData.ethnicity = formData.ethnicity;
		viewData.id = formData.id;
		viewData.identification_number = formData.identification_number;
		viewData.marital_status = formData.marital_status;
		viewData.mobile = formData.mobile;
		viewData.name = formData.name;
		viewData.nationality = formData.nationality;
		viewData.position = formData.position;
		viewData.religion = formData.religion;
		viewData.section = formData.section;
		viewData.sex = formData.sex;
		viewData.work_period = formData.work_period;
		viewData.working_status = formData.working_status;

		return formData;
	}
}
