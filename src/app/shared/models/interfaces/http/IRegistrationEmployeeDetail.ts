export interface IRegistrationEmployeeDetail {
	employee: IEmployee;
	family: IFamily[];
}

export interface IEmployee {
  termination_code: string;
  termination_date: string;
  postal_code: string;
  address_detail: any;
  effective_date_it0006: string;
  effective_date_it0002: string;
  position_name_s: string;
  position_code_s: string;
  position_name_c: string;
  title_th: string;
	title_en: string;
	full_name_th: string;
	employee_id: string;
	termination_reason: string;
	department_code: string;
	position_abbr_c: string;
	position_abbr_s: string;
	national_id: string;
	nationality: string;
	sub_district: string;
	district: string;
	province: string;
	joining_date: string;
	full_name_en: string;
	gender: string;
	status: string;
	division: string;
	bureau: string;
	section: string;
	department: string;
	position_code_c: string;
	cost_center_code: string;
	c_level: string;
	effective_date_it0001: string;
	marital_status: string;
	religion: string;
	birth_date: string;
	ethnicity: string;
	house_number: string;
	country: string;
}

export interface IFamily {
	data_type_code: string;
	relationship_with_employee: string;
	child_order: string;
	title: string;
	full_name: string;
	gender: string;
	birth_date: string;
	marital_status: string;
	ethnicity: string;
	nationality: string;
	family_occupation: string;
	effective_start_date_it0021: string;
	termination_date_family: string;
	termination_reason_family: string;
	department_code: string;
	national_id: string;
	cost_center_code: string;
	modification_date_it0021: string;
}
