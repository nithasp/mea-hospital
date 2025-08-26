import { IRegistrationEmployee } from "../interfaces/http/IRegistrationEmployee";

export class RegistrationEmployeeViewModel {
	title: string;
	full_name_th: string;
	employee_id: string;
	termination_reason: string;
	department_code: string;
	position_name_c: string;
	position_abbr_c: string;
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
	section: string;
	department: string;
	position_code: string;
	cost_center_code: string;
	c_level: string;
	effective_date_it_0021: string;
	marital_status: string;
	religion: string;
	birthdate: string;
	ethnicity: string;
	house_number: string;
	country: string;

	department_th: string;

	// data_type_code: string;
	// relation: string;
	// relation_th: string;
	// childhood_order: string;
	// title_th: string;
	// gender_th: string;
	// marital_status_th: string;
	// ethnicity_th: string;
	// nationality_th: string;
	// family_occupation: string;
	// family_occupation_th: string;
	// termination_discontinuance_of_being_a_family_member: string;
	// termination_discontinuance_of_being_a_family_member_th: string;
	// reasons_for_termination_disengagement_from_family: string;
	// reasons_for_termination_disengagement_from_family_th: string;
	// termination_reason_th: string;
	// modified_date_it_0021: string;

	static mapFromHttpModel(httpData: IRegistrationEmployee): RegistrationEmployeeViewModel {
		const viewData: RegistrationEmployeeViewModel = new RegistrationEmployeeViewModel();

		viewData.title = httpData.title;
		viewData.full_name_th = httpData.full_name_th;
		viewData.employee_id = httpData.employee_id;
		viewData.termination_reason = httpData.termination_reason;
		viewData.department_code = httpData.department_code;
		viewData.position_name_c = httpData.position_name_c;
		viewData.position_abbr_c = httpData.position_abbr_c;
		viewData.national_id = httpData.national_id;
		viewData.nationality = httpData.nationality;
		viewData.sub_district = httpData.sub_district;
		viewData.district = httpData.district;
		viewData.province = httpData.province;
		viewData.joining_date = httpData.joining_date;
		viewData.full_name_en = httpData.full_name_en;
		viewData.gender = httpData.gender;
		viewData.status = httpData.status;
		viewData.division = httpData.division;
		viewData.section = httpData.section;
		viewData.department = httpData.department;
		viewData.department_th = httpData.department;
		viewData.position_code = httpData.position_code;
		viewData.cost_center_code = httpData.cost_center_code;
		viewData.c_level = httpData.c_level;
		viewData.effective_date_it_0021 = httpData.effective_date_it0001;
		viewData.marital_status = httpData.marital_status;
		viewData.religion = httpData.religion;
		viewData.birthdate = httpData.birth_date;
		viewData.ethnicity = httpData.ethnicity;
		viewData.house_number = httpData.house_number;
		viewData.country = httpData.country;

		return viewData;
	}
}
