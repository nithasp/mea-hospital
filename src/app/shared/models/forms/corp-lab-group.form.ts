import { FormControl, Validators } from "@angular/forms";
import { ALPHA_NUMERIC_REGEXP, NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";
import { formatDateTime, getCurrentLocalDateTime, parseDate } from "@shared/functions/date.functions";

import { CorpLabGroupViewModel } from "../view/corp-lab-group.view";

interface ICorpLabGroupForm {
	item_id: FormControl<string | null> | string | null;
	item_name_english: FormControl<string | null> | string | null;
	item_name_local: FormControl<string | null> | string | null;
	search_keyword: FormControl<string[] | null> | string[] | null;
	unit_english: FormControl<string | null> | string | null;
	unit_local: FormControl<string | null> | string | null;
	lab_class_id: FormControl<number | null> | number | null;
	specimen_id: FormControl<number | null> | number | null;
	lab_category: FormControl<number | null> | number | null;
	lab_sub_category: FormControl<number | string | null> | number | string | null;
	order_confirm_text: FormControl<string | null> | string | null;
	instruction_english: FormControl<string | null> | string | null;
	instruction_local: FormControl<string | null> | string | null;
	description_english: FormControl<string | null> | string | null;
	description_local: FormControl<string | null> | string | null;
	turnaround_time: FormControl<number | null> | number | null;
	income_type: FormControl<number | null> | number | null;
	no_expiry: FormControl<string | boolean | null> | string | boolean | null;
	slp_code: FormControl<number | null> | number | null;
	account_code: FormControl<number | null> | number | null;
	start_date: FormControl<string | null> | string | null;
	end_date: FormControl<string | null> | string | null;
	active_status: FormControl<string | boolean | null> | string | boolean | null;
	time_unit: FormControl<string | null> | string | null;
	check_history: FormControl<string | boolean | null> | string | boolean | null;
	check_history_day: FormControl<number | null> | number | null;
	check_history_time_unit: FormControl<number | null> | number | null;
	lis_code: FormControl<string | null> | string | null;
	reference_code: FormControl<string | null> | string | null;
	govt_name: FormControl<string | null> | string | null;
	tmt: FormControl<string[] | null> | string[] | null;
	ahfs: FormControl<string | null> | string | null;
	ucef_code: FormControl<string | null> | string | null;
	required_form: FormControl<Array<string> | null> | Array<string> | null;
	created_by: FormControl<number | null> | number | null;
	updated_by: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	notification_status: FormControl<number | null> | number | null;
	order_confirm_text_status: FormControl<string | boolean | null> | string | boolean | null;
	permission_control: FormControl<string | boolean | null> | string | boolean | null;
	commission: FormControl<string | boolean | null> | string | boolean | null;
	doctor_fee: FormControl<string | boolean | null> | string | boolean | null;
	required_form_status: FormControl<string | boolean | null> | string | boolean | null;
	conceal_result: FormControl<string | boolean | null> | string | boolean | null;
	lab_items: FormControl<Array<number> | null> | Array<number> | null;
	blood_related: FormControl<boolean | null> | boolean | null;
	price: FormControl<number | null> | number | null;
	pricing_id: FormControl<number | null> | number | null;
}

export class LabGroupFrom implements ICorpLabGroupForm {
	item_id = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(ALPHA_NUMERIC_REGEXP)],
		nonNullable: true
	});
	item_name_english = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	item_name_local = new FormControl<string | null>(null);
	search_keyword = new FormControl<string[] | null>([]);
	unit_english = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	unit_local = new FormControl<string | null>(null);
	lab_class_id = new FormControl<number | null>(null, { validators: [Validators.required] });
	specimen_id = new FormControl<number | null>(null, { validators: [Validators.required] });
	lab_category = new FormControl<number | null>(null);
	lab_sub_category = new FormControl<number | string | null>(null);
	order_confirm_text = new FormControl<string | null>(null, { validators: [Validators.required] });
	instruction_english = new FormControl<string | null>(null);
	instruction_local = new FormControl<string | null>(null);
	description_english = new FormControl<string | null>(null);
	description_local = new FormControl<string | null>(null);
	turnaround_time = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)]
	});
	no_expiry = new FormControl<string | boolean | null>(null);
	income_type = new FormControl<number | null>(null);
	slp_code = new FormControl<number | null>(null);
	account_code = new FormControl<number | null>(null);
	start_date = new FormControl<string | null>(getCurrentLocalDateTime(), { validators: [Validators.required] });
	end_date = new FormControl<string | null>(null);
	active_status = new FormControl<string | boolean | null>(null);
	time_unit = new FormControl<string | null>(null);
	check_history = new FormControl<string | boolean | null>(null);
	check_history_day = new FormControl<number | null>(null);
	check_history_time_unit = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});

	lis_code = new FormControl<string | null>(null);
	reference_code = new FormControl<string | null>(null);
	govt_name = new FormControl<string | null>(null);
	tmt = new FormControl<string[] | null>([]);
	ahfs = new FormControl<string | null>(null);
	ucef_code = new FormControl<string | null>(null);
	required_form = new FormControl<string[] | null>([]);
	created_by = new FormControl<number | null>(null);
	updated_by = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(null);
	notification_status = new FormControl<number | null>(null);
	order_confirm_text_status = new FormControl<string | boolean | null>(null);
	permission_control = new FormControl<string | boolean | null>(null);
	commission = new FormControl<string | boolean | null>(null);
	doctor_fee = new FormControl<string | boolean | null>(null);
	required_form_status = new FormControl<string | boolean | null>(null);
	conceal_result = new FormControl<string | boolean | null>(null);
	lab_items = new FormControl<Array<number> | Array<number> | null>([]);
	blood_related = new FormControl<boolean | null>(null);
	price = new FormControl<number | null>(0);
	pricing_id = new FormControl<number | null>(0);
}

export class LabGroupFromModal implements ICorpLabGroupForm {
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english: string;
	unit_local: string;
	lab_class_id: number;
	specimen_id: number;
	lab_category: number;
	lab_sub_category: number | string;
	order_confirm_text: string;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	turnaround_time: number;
	income_type: number;
	slp_code: number;
	account_code: number;
	start_date: string;
	end_date: string | null;
	active_status: string | boolean;
	time_unit: string;
	check_history: boolean | string;
	check_history_day: number;
	check_history_time_unit: number;
	lis_code: string;
	reference_code: string;
	govt_name: string;
	tmt: string[];
	ahfs: string;
	ucef_code: string;
	required_form: Array<string>;
	created_by: number;
	updated_by: number;
	is_active: number;
	notification_status: number;
	order_confirm_text_status: string | boolean;
	permission_control: string | boolean;
	commission: string | boolean;
	doctor_fee: string | boolean;
	required_form_status: string | boolean;
	conceal_result: string | boolean;
	no_expiry: string | boolean;
	result_type: string;
	result_unit: number;
	lab_items: Array<number>;
	blood_related: boolean;
	price: number;
	pricing_id: number | null;

	static mapFromViewModel(viewData: CorpLabGroupViewModel): LabGroupFromModal {
		let formData: any = new LabGroupFromModal();
		formData = { ...viewData };
		formData.search_keyword = viewData.search_keyword ?? [];
		formData.tmt = viewData.tmt ?? [];
		formData.lab_sub_category = viewData.lab_sub_category;
		formData.lab_class_id = viewData.lab_class.id;
		formData.slp_code = viewData.slp_code;
		formData.account_code = viewData.account_code ? viewData.account_code.id : null;
		formData.specimen_id = viewData.specimen.id;
		formData.lab_category = viewData.lab_category;
		formData.no_expiry = viewData.no_expiry === "Y" ? true : false;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.end_date = viewData.end_date ? formatDateTime(new Date(viewData.end_date), "YYYY-MM-DD") : "";
		formData.price = viewData.pricing.opd_price;
		formData.pricing_id = viewData.pricing.id;
		return formData as LabGroupFromModal;
	}
}
