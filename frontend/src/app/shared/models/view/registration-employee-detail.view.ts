import { IFamily, IRegistrationEmployeeDetail } from "../interfaces/http/IRegistrationEmployeeDetail";

export class RegistrationEmployeeDetailViewModel {
	title_th: string;
	title_en: string;
	full_name_th: string;
	employee_code: string;
	termination_reason: string;
	department_code: string;
	national_id: string;
	nationality: string;
	sub_district: string;
	district: string;
	province: string;
	joining_date: string;
	full_name_en: string;
	gender: string;
	status: string;
	bureau: string;
	division: string;
	section: string;
	department: string;
	position_code_c: string;
	position_name_c: string;
	position_abbr_c: string;
  position_code_s: string;
	position_name_s: string;
	position_abbr_s: string;
	cost_center_code: string;
	c_level: string;
	effective_date_it0001: string;
	effective_date_it0002: string;
	effective_date_it0006: string;
	marital_status: string;
	religion: string;
	birth_date: string;
	ethnicity: string;
	house_number: string;
	country: string;
	address_detail: string;
	postal_code: string;
	termination_code: string;
	termination_date: string;
	family: RegistrationEmployeeDetailFamilyViewModel[];

	static mapFromHttpModel(httpData: IRegistrationEmployeeDetail): RegistrationEmployeeDetailViewModel {
		const viewData: RegistrationEmployeeDetailViewModel = new RegistrationEmployeeDetailViewModel();
		const employeeDetail = httpData.employee;

		viewData.title_th = employeeDetail.title_th;
		viewData.title_en = employeeDetail.title_en;
		viewData.full_name_th = employeeDetail.full_name_th;
		viewData.employee_code = employeeDetail.employee_id;
		viewData.termination_reason = employeeDetail.termination_reason;
		viewData.department_code = employeeDetail.department_code;
		viewData.national_id = employeeDetail.national_id;
		viewData.nationality = employeeDetail.nationality;
		viewData.sub_district = employeeDetail.sub_district;
		viewData.district = employeeDetail.district;
		viewData.province = employeeDetail.province;
		viewData.joining_date = employeeDetail.joining_date;
		viewData.full_name_en = employeeDetail.full_name_en;
		viewData.gender = employeeDetail.gender;
		viewData.status = employeeDetail.status;
		viewData.bureau = employeeDetail.bureau;
		viewData.division = employeeDetail.division;
		viewData.section = employeeDetail.section;
		viewData.department = employeeDetail.department;
		viewData.position_code_c = employeeDetail.position_code_c;
		viewData.position_name_c = employeeDetail.position_name_c;
		viewData.position_abbr_c = employeeDetail.position_abbr_c;
    viewData.position_code_s = employeeDetail.position_code_s;
		viewData.position_name_s = employeeDetail.position_name_s;
		viewData.position_abbr_s = employeeDetail.position_abbr_s;
		viewData.cost_center_code = employeeDetail.cost_center_code;
		viewData.c_level = employeeDetail.c_level;
		viewData.effective_date_it0001 = employeeDetail.effective_date_it0001;
		viewData.effective_date_it0002 = employeeDetail.effective_date_it0002;
		viewData.effective_date_it0006 = employeeDetail.effective_date_it0006;
		viewData.marital_status = employeeDetail.marital_status;
		viewData.religion = employeeDetail.religion;
		viewData.birth_date = employeeDetail.birth_date;
		viewData.ethnicity = employeeDetail.ethnicity;
		viewData.house_number = employeeDetail.house_number;
		viewData.country = employeeDetail.country;
		viewData.address_detail = employeeDetail.address_detail;
		viewData.postal_code = employeeDetail.postal_code;
		viewData.termination_date = employeeDetail.termination_date;
		viewData.termination_code = employeeDetail.termination_code;


		viewData.family = httpData.family.map(familyMember =>
			RegistrationEmployeeDetailFamilyViewModel.mapFromHttpModel(familyMember)
		);

		return viewData;
	}
}

export class RegistrationEmployeeDetailFamilyViewModel {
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

	static mapFromHttpModel(httpData: IFamily): RegistrationEmployeeDetailFamilyViewModel {
		const viewData: RegistrationEmployeeDetailFamilyViewModel = new RegistrationEmployeeDetailFamilyViewModel();

		viewData.data_type_code = httpData.data_type_code;
		viewData.relationship_with_employee = httpData.relationship_with_employee;
		viewData.child_order = httpData.child_order;
		viewData.title = httpData.title;
		viewData.full_name = httpData.full_name;
		viewData.gender = httpData.gender;
		viewData.birth_date = httpData.birth_date;
		viewData.marital_status = httpData.marital_status;
		viewData.ethnicity = httpData.ethnicity;
		viewData.nationality = httpData.nationality;
		viewData.family_occupation = httpData.family_occupation;
		viewData.effective_start_date_it0021 = httpData.effective_start_date_it0021;
		viewData.termination_date_family = httpData.termination_date_family;
		viewData.termination_reason_family = httpData.termination_reason_family;
		viewData.department_code = httpData.department_code;
		viewData.national_id = httpData.national_id;
		viewData.cost_center_code = httpData.cost_center_code;
		viewData.modification_date_it0021 = httpData.modification_date_it0021;

		return viewData;
	}
}
