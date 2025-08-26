import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { ALPHA_NUMERIC_REGEXP, NUMBER_REGEXP, NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";
import { getCurrentLocalDateTime, parseDate } from "@shared/functions/date.functions";

import { CorpLabItemViewModel } from "../view/corp-lab-item.view";
import { LabResultModal } from "../view/radiology-item.view";

interface ICorpLabItemForm {
	item_id: FormControl<string | null> | string | null;
	item_name_english: FormControl<string | null> | string | null;
	item_name_local: FormControl<string | null> | string | null;
	search_keyword: FormControl<string[] | null> | string[] | null;
	unit_english: FormControl<string | null> | string | null;
	unit_local: FormControl<string | null> | string | null;
	lab_class_id: FormControl<number | null> | number | null;
	specimen_id: FormControl<number | null> | number | null;
	lab_category: FormControl<number | null> | number | null;
	order_confirm_text: FormControl<string | null> | string | null;
	instruction_english: FormControl<string | null> | string | null;
	instruction_local: FormControl<string | null> | string | null;
	description_english: FormControl<string | null> | string | null;
	description_local: FormControl<string | null> | string | null;
	turnaround_time: FormControl<number | null> | number | null;
	income_type: FormControl<number | null> | number | null;
	no_expiry: FormControl<string | boolean | null> | string | boolean | null;
	slp_code: FormControl<number | null> | number | null;
	lab_sub_category: FormControl<number | string | null> | number | string | null;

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
	result_type: FormControl<string | null> | string | null;
	result_unit: FormControl<number | null> | number | null;
	result_unit_value: FormControl<string | null> | string | null;
	// lab_result: FormGroup<ILabItemResultForm>;
	account_code: FormControl<number | null> | number | null;
	blood_related: FormControl<boolean | null> | boolean | null;
}

interface ILabItemValueResultForm {
	patient_condition_id: FormControl<Array<number> | null> | number[] | null;
	normal_range_low: FormControl<number | null> | number | null;
	normal_range_high: FormControl<number | null> | number | null;
	critical_range_low: FormControl<number | null> | number | null;
	critical_range_hig?: FormControl<number | null> | number | null;
	diff_value: FormControl<number | null> | number | null;
	lab_result_id?: FormControl<number | null> | number | null;
}

interface ILabItemChoiceResultForm {
	patient_condition_id: FormControl<Array<number> | null> | number[] | null;
	possible_value: FormArray<any> | string[] | null;
	abnormal_value: FormArray<any> | string[] | null;
	critical_value: FormArray<any> | string[] | null;
	lab_result_id?: FormControl<number | null> | number | null;
}

export class LabItemForm implements ICorpLabItemForm {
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
	start_date = new FormControl<string | null>(getCurrentLocalDateTime());
	end_date = new FormControl<string | null>(null);
	active_status = new FormControl<string | boolean | null>(null);
	time_unit = new FormControl<string | null>(null);
	check_history = new FormControl<string | boolean | null>(null);
	check_history_day = new FormControl<number | null>(null);
	check_history_time_unit = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	lab_sub_category = new FormControl<number | string | null>(null);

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
	result_type = new FormControl<string | null>("value", { validators: [Validators.required], nonNullable: true });
	result_unit = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	result_unit_value = new FormControl<string | null>(null);
	// lab_result = new FormGroup(new LabItemResultForm());
	account_code = new FormControl<number | null>(null);
	blood_related = new FormControl<boolean | null>(null);
	price = new FormControl<number | null>(null);
	pricing_id = new FormControl<number | null>(null);
}

export class LabItemValueResultForm implements ILabItemValueResultForm {
	patient_condition_id = new FormControl<Array<number> | null>(null);
	normal_range_low = new FormControl<number | null>(null, {
		validators: [Validators.required, Validators.pattern(NUMBER_REGEXP)],
		nonNullable: true
	});
	normal_range_high = new FormControl<number | null>(null, {
		validators: [Validators.required, Validators.pattern(NUMBER_REGEXP)],
		nonNullable: true
	});
	critical_range_low = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_REGEXP)],
		nonNullable: true
	});
	critical_range_high = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_REGEXP)],
		nonNullable: true
	});
	diff_value = new FormControl<number | null>(null, {
		validators: [Validators.pattern(NUMBER_REGEXP)],
		nonNullable: true
	});
	lab_result_id = new FormControl<number | null>(null);
}

export class LabItemChoiceResultForm implements ILabItemChoiceResultForm {
	patient_condition_id = new FormControl<Array<number> | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	possible_value = new FormArray([addFormControlStringNonNullable()]);
	abnormal_value = new FormArray([addFormControlStringNonNullable()]);
	critical_value = new FormArray([addFormControlStringNonNullable()]);
	lab_result_id = new FormControl<number | null>(null);
}

export class LabItemFormModal implements ICorpLabItemForm {
	id: number;
	item_id: string;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	unit_english: string;
	unit_local: string;
	lab_class_id: number;
	specimen_id: number;
	lab_category: number;
	lab_lab_sub_category: number;
	order_confirm_text: string;
	instruction_english: string;
	instruction_local: string;
	description_english: string;
	description_local: string;
	turnaround_time: number;
	lab_sub_category: number | string;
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
	result_unit_value: string;

	lab_result?: LabItemValueResultFormModel[] | LabItemChoiceResultFormModel[];
	updated_by_name: string;
	updated_at: string;
	blood_related: boolean;
	price?:number;
	pricing_id?: number |null;

	static mapFromViewModel(viewData: CorpLabItemViewModel): CorpLabItemViewModel {
		let formData: any = new LabItemFormModal();
		formData = { ...viewData };
		formData.search_keyword = viewData.search_keyword ?? [];
		formData.tmt = viewData.tmt ?? [];
		formData.required_form = viewData.required_form ?? [];
		formData.lab_class_id = Number(viewData.lab_class.id);
		formData.specimen_id = Number(viewData.specimen.id);
		formData.lab_category = viewData.lab_category;
		formData.lab_sub_category = viewData.lab_sub_category;
		formData.account_code = viewData.account_code ? Number(viewData.account_code.id) : null;
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.result_unit_value = viewData.result_unit_obj?.unit_english ?? "";
		formData.price = viewData.pricing.opd_price;
		formData.pricing_id = viewData.pricing.id;
		return formData as CorpLabItemViewModel;
	}
}

export class LabItemValueResultFormModel implements ILabItemValueResultForm {
	patient_condition_id: number[];
	normal_range_low: number;
	normal_range_high: number;
	critical_range_low: number;
	critical_range_high: number;
	diff_value: number;
	lab_result_id?: number;

	static mapFromViewModel(viewData: LabResultModal): LabItemValueResultFormModel {
		let formData = new LabItemValueResultFormModel();
		formData.patient_condition_id = viewData.patient_condition_id;
		formData.normal_range_low = viewData.normal_range_low;
		formData.normal_range_high = viewData.normal_range_high;
		formData.critical_range_low = viewData.critical_range_low;
		formData.critical_range_high = viewData.critical_range_high;
		formData.diff_value = viewData.diff_value;
		formData.lab_result_id = viewData.lab_result_id;

		return formData;
	}
}
export class LabItemChoiceResultFormModel implements ILabItemChoiceResultForm {
	patient_condition_id: number[];
	possible_value: string[];
	abnormal_value: string[];
	critical_value: string[];
	lab_result_id?: number;

	static mapFromViewModel(viewData: LabResultModal): LabItemChoiceResultFormModel {
		let formData = new LabItemChoiceResultFormModel();
		formData.patient_condition_id = viewData.patient_condition_id;
		formData.possible_value = viewData.possible_value;
		formData.abnormal_value = viewData.abnormal_value;
		formData.critical_value = viewData.critical_value;
		formData.lab_result_id = viewData.lab_result_id;

		return formData;
	}

	static patchFormGroup(
		formGroup: FormGroup<LabItemChoiceResultForm>,
		value: LabItemChoiceResultFormModel
	): FormGroup<LabItemChoiceResultForm> {
		formGroup.controls.patient_condition_id.patchValue(value.patient_condition_id);
		formGroup.controls.lab_result_id.patchValue(value.lab_result_id ?? null);
		formGroup.controls.abnormal_value.removeAt(0);
		formGroup.controls.possible_value.removeAt(0);
		formGroup.controls.critical_value.removeAt(0);
		value.abnormal_value?.map(_data => formGroup.controls.abnormal_value.push(addFormControlStringNonNullable(_data)));
		value.possible_value?.map(_data => formGroup.controls.possible_value.push(addFormControlStringNonNullable(_data)));
		value.critical_value?.map(_data => formGroup.controls.critical_value.push(addFormControlStringNonNullable(_data)));

		return formGroup;
	}
}

export function addFormControlStringNonNullable(value = "") {
	return new FormControl<string | null>(value, {
		validators: [Validators.required],
		nonNullable: true
	});
}
