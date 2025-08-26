import { FormControl, Validators } from "@angular/forms";
import { ALPHA_NUMERIC_REGEXP, NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";
import { getCurrentLocalDateTime, parseDate } from "@shared/functions/date.functions";

import { CorpRadiologyItemMedicalCodeList } from "../interfaces/http/ICorpRadiologyItem";
import { CorpServiceItemViewModel } from "../view/corp-service-item.view";

interface ICorpServiceItemForm {
	id: FormControl<number | null> | number | null;
	item_id: FormControl<string | null> | string | null;
	item_name_english: FormControl<string | null> | string | null;
	item_name_local: FormControl<string | null> | string | null;
	search_keyword: FormControl<string[] | null> | string[] | null;
	unit_english: FormControl<number | null> | number | null;
	unit_local: FormControl<number | null> | number | null;
	order_confirm_text: FormControl<string | null> | string | null;
	order_confirm_text_status: FormControl<string | boolean | null> | string | boolean | null;
	instruction_english: FormControl<string | null> | string | null;
	instruction_local: FormControl<string | null> | string | null;
	description_english: FormControl<string | null> | string | null;
	description_local: FormControl<string | null> | string | null;
	account_code: FormControl<number | null> | number | null;
	start_date: FormControl<string | null> | string | null;
	is_active: FormControl<boolean | null> | boolean | null;
	check_history: FormControl<string | boolean | null> | string | boolean | null;
	check_history_time_unit: FormControl<number | null> | number | null;
	check_history_day: FormControl<number | null> | number | null;
	doctor_fee: FormControl<string | boolean | null> | string | boolean | null;
	commission: FormControl<string | boolean | null> | string | boolean | null;
	reference_code: FormControl<string | null> | string | null;
	govt_name: FormControl<string | null> | string | null;
	tmt: FormControl<number[] | null> | number[] | null;
	ahfs: FormControl<string | null> | string | null;
	ucef_code: FormControl<string | null> | string | null;
	required_form: FormControl<number[] | null> | number[] | null;
	required_form_status: FormControl<string | boolean | null> | string | boolean | null;
	permission_control: FormControl<string | boolean | null> | string | boolean | null;
	procedure_category: FormControl<number | null> | number | null;
	sub_category: FormControl<number | null> | number | null;
	duration: FormControl<number | null> | number | null;
	duration_unit: FormControl<number | null> | number | null;
	medical_code_parent_id: FormControl<number[] | null> | number[] | null;
	medical_code_child_id: FormControl<number[] | null> | number[] | null;
	is_procedure: FormControl<number | null> | number | null;
	is_dental: FormControl<number | null> | number | null;
	is_billing: FormControl<number | null> | number | null;
	is_service: FormControl<number | null> | number | null;
	service_type: FormControl<string | null> | string | null;
	pricing: FormControl<number | null> | number | null;
	pricing_id: FormControl<number | null> | number | null;
}

export class CorpServiceItemForm implements ICorpServiceItemForm {
	id = new FormControl<number | null>(null);
	item_id = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(ALPHA_NUMERIC_REGEXP)],
		nonNullable: true
	});
	item_name_english = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	item_name_local = new FormControl<string | null>(null);
	search_keyword = new FormControl<string[] | null>([]);
	unit_english = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	unit_local = new FormControl<number | null>(null);
	order_confirm_text = new FormControl<string | null>(null, { validators: [Validators.required] });
	order_confirm_text_status = new FormControl<string | boolean | null>(null);
	instruction_english = new FormControl<string | null>(null);
	instruction_local = new FormControl<string | null>(null);
	description_english = new FormControl<string | null>(null);
	description_local = new FormControl<string | null>(null);
	account_code = new FormControl<number | null>(null);
	start_date = new FormControl<string | null>(getCurrentLocalDateTime(), { validators: [Validators.required] });
	is_active = new FormControl<boolean | null>(null);
	check_history = new FormControl<string | boolean | null>(null);
	check_history_time_unit = new FormControl<number | null>(null);
	check_history_day = new FormControl<number | null>(null);
	doctor_fee = new FormControl<string | boolean | null>(null);
	commission = new FormControl<string | boolean | null>(null);
	reference_code = new FormControl<string | null>(null);
	govt_name = new FormControl<string | null>(null);
	tmt = new FormControl<number[] | null>(null);
	ahfs = new FormControl<string | null>(null);
	ucef_code = new FormControl<string | null>(null);
	required_form = new FormControl<number[] | null>(null);
	required_form_status = new FormControl<string | boolean | null>(null);
	permission_control = new FormControl<string | boolean | null>(null);
	procedure_category = new FormControl<number | null>(null);
	sub_category = new FormControl<number | null>(null);
	duration = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)]
	});
	duration_unit = new FormControl<number | null>(null);
	medical_code_parent_id = new FormControl<number[] | null>(null);
	medical_code_child_id = new FormControl<number[] | null>(null);
	is_procedure = new FormControl<number | null>(0);
	is_dental = new FormControl<number | null>(0);
	is_billing = new FormControl<number | null>(0);
	is_service = new FormControl<number | null>(1);
	service_type = new FormControl<string | null>(null);
	pricing = new FormControl<number | null>(null);
	pricing_id = new FormControl<number | null>(0);
}

export class CorpServiceItemFormModel implements ICorpServiceItemForm {
	id: number;
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english: number;
	unit_local: number;
	order_confirm_text: string;
	order_confirm_text_status: string | boolean;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	account_code: number | null;
	start_date: string;
	is_active: boolean;
	check_history: string | boolean;
	check_history_time_unit: number;
	check_history_day: number;
	doctor_fee: string | boolean;
	commission: string | boolean;
	reference_code: string;
	govt_name: string;
	tmt: number[];
	ahfs: string;
	ucef_code: string;
	required_form: number[];
	required_form_status: string | boolean;
	permission_control: string | boolean;
	procedure_category: number;
	sub_category: number;
	duration: number;
	duration_unit: number;
	medical_code_parent_id: number[];
	medical_code_child_id: number[];
	medical_code_list: CorpRadiologyItemMedicalCodeList[];
	diagnosis_list: CorpRadiologyItemMedicalCodeList[];
	is_procedure: number;
	is_dental: number;
	is_billing: number;
	is_service: number;
	service_type: string | null;
	pricing: number | null;
	pricing_id: number | null;

	static mapFromViewModel(viewData: CorpServiceItemViewModel): CorpServiceItemFormModel {
		let formData = new CorpServiceItemFormModel();

		formData.id = viewData.id;
		formData.item_id = viewData.item_id;
		formData.item_name_english = viewData.item_name_english;
		formData.item_name_local = viewData.item_name_local;
		formData.search_keyword = viewData.search_keyword;
		formData.unit_english = viewData.unit_english;
		formData.unit_local = viewData.unit_local;
		formData.order_confirm_text = viewData.order_confirm_text;
		formData.order_confirm_text_status = viewData.order_confirm_text_status;
		formData.instruction_english = viewData.instruction_english;
		formData.instruction_local = viewData.instruction_local;
		formData.description_english = viewData.description_english;
		formData.description_local = viewData.description_local;
		formData.account_code = viewData.account_code ? Number(viewData.account_code.id) : null;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.is_active = !!viewData.is_active;
		formData.check_history = viewData.check_history;
		formData.check_history_time_unit = viewData.check_history_time_unit;
		formData.check_history_day = viewData.check_history_day;
		formData.doctor_fee = viewData.doctor_fee;
		formData.commission = viewData.commission;
		formData.reference_code = viewData.reference_code;
		formData.govt_name = viewData.govt_name;
		formData.tmt = viewData.tmt;
		formData.ahfs = viewData.ahfs;
		formData.ucef_code = viewData.ucef_code;
		formData.required_form = viewData.required_form;
		formData.required_form_status = viewData.required_form_status;
		formData.permission_control = viewData.permission_control;
		formData.procedure_category = viewData.procedure_category;
		formData.sub_category = viewData.sub_category;
		formData.duration = viewData.duration;
		formData.duration_unit = viewData.duration_unit;
		formData.medical_code_list = viewData.medical_code_list;
		formData.diagnosis_list = viewData.diagnosis_list;
		formData.is_procedure = viewData.is_procedure;
		formData.is_dental = viewData.is_dental;
		formData.service_type =
			viewData.is_dental === 1
				? "dental"
				: viewData.is_procedure === 1
				? "procedure"
				: viewData.is_billing === 1
				? "billing"
				: null;
		formData.pricing = viewData.pricing.opd_price;
		formData.pricing_id = viewData.pricing.id;
		return formData;
	}
}
