import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { ALPHA_NUMERIC_REGEXP, NUMBER_REGEXP} from "@shared/constants/regexp";
import { getCurrentLocalDateTime, parseDate } from "@shared/functions/date.functions";

import { IBucketAttachment } from "../interfaces/http/IBucketAttachment";
import {
	IFrequency,
	IPharmacyIntakeOptions,
	IPrescription,
	IPrescriptionCondition,
	IPrescriptionTemplate
} from "../interfaces/http/ICorpPharmacyItem";
import { CorpPharmacyItemViewModel } from "../view/corp-pharmacy-item.view";
import { InventoryMasterInventoryItemViewModel } from "../view/inventory-master-inventory-item.view";

interface ICorpPharmacyItemForm {
	item_id: FormControl<string | null> | string | null;
	item_name: FormControl<string | null> | string | null;
	item_name_local: FormControl<string | null> | string | null;
	search_keyword: FormControl<string[] | null> | string[] | null;
	generic_name?: FormControl<number[] | null> | number[] | null;
	generic_name_local?: FormControl<string[] | null> | string[] | null;
	trade_name?: FormControl<string | null> | string | null;
	trade_name_local?: FormControl<string | null> | string | null;
	strength?: FormControl<number | null> | number | null;
	strength_unit?: FormControl<number | string | null> | number | string | null;
	dosage_form?: FormControl<number | null> | number | null;
	item_source?: FormControl<string | null> | string | null;
	indication: FormControl<string | null> | string | null;
	indication_local?: FormControl<string | null> | string | null;
	special_note: FormControl<string | null> | string | null;
	special_note_local?: FormControl<string | null> | string | null;
	pharmaceutical_properties?: FormControl<string | null> | string | null;
	pharmaceutical_properties_local?: FormControl<string | null> | string | null;
	description?: FormControl<string | null> | string | null;
	description_local?: FormControl<string | null> | string | null;
	order_confirm_text_status: FormControl<number | boolean | null> | number | boolean | null;
	order_note: FormControl<string | null> | string | null;

	order_confirm_text: FormControl<string | null> | string | null;
	item_in_hospital: FormControl<string | boolean | null> | string | boolean | null;
	is_active: FormControl<string | boolean | null> | string | boolean | null;
	active_status_note: FormControl<string | null> | string | null;
	start_date: FormControl<string | null> | string | null;

	uploaded_image: FormControl<string | null> | string | null;
	uploaded_qr_code: FormControl<string | null> | string | null;
	qr_code_refers_to: FormControl<string | null> | string | null;
	web_site_url: FormControl<string | null> | string | null;

	prescription_templates: FormGroup<PrescriptionTemplateForm> | PrescriptionTemplateFormModel;

	maximum_dispensing_quantity: FormControl<number | null> | number | null;
	maximum_dispensing_unit: FormControl<number | null> | number | null;
	maximum_duration: FormControl<number | null> | number | null;
	duration_unit: FormControl<number | null> | number | null;

	no_remedication: FormControl<string | boolean | null> | string | boolean | null;
	check_history_status: FormControl<string | boolean | null> | string | boolean | null;
	check_history_alert: FormControl<number | null> | number | null;
	check_history: FormControl<number | null> | number | null;
	check_history_unit: FormControl<number | null> | number | null;
	alert_condition_status: FormControl<number | null> | number | null;

	drug_category?: FormControl<number | null> | number | null;
	drug_sub_category?: FormControl<number | null> | number | null;
	drug_family?: FormControl<number | null> | number | null;
	drug_type?: FormControl<number | null> | number | null;
	formulary_system?: FormControl<number | null> | number | null;
	drug_control_type?: FormControl<number | null> | number | null;

	permission_control?: FormControl<string | boolean | null> | string | boolean | null;
	had_status?: FormControl<string | boolean | null> | string | boolean | null;
	pharmacokinetics?: FormControl<string | null> | string | null;
	had_dosage_description?: FormControl<string | null> | string | null;
	notify_ordering_person?: FormControl<string | null> | string | null;
	had_attachment?: FormControl<string | null> | string | null;
	due_status?: FormControl<string | boolean | null> | string | boolean | null;
	due_form_name?: FormControl<string | null> | string | null;

	child_status?: FormControl<string | boolean | null> | string | boolean | null;
	child_min_age?: FormControl<number | null> | number | null;
	child_minimum_age_unit?: FormControl<number | null> | number | null;
	child_max_age?: FormControl<number | null> | number | null;
	child_maximum_age_unit?: FormControl<number | null> | number | null;

	sex_status?: FormControl<string | boolean | null> | string | boolean | null;
	sex?: FormControl<number | null> | number | null;
	pregnancy_and_lactation_status?: FormControl<string | boolean | null> | string | boolean | null;
	alert_message?: FormControl<string | null> | string | boolean | null;
	g6pd_status?: FormControl<string | boolean | null> | string | boolean | null;

	tmt_tp?: FormControl<string | null> | string | null;
	tmt_gp?: FormControl<string | null> | string | null;
	ahfs?: FormControl<string | null> | string | null;
	price?: FormControl<number | null> | number | null;
	pricing_id?: FormControl<number | null> | number | null;
	id?: FormControl<number | null> | number | null;

  inventory_item_id: FormControl<number | null> | number | null;
  inventory_item_name: FormControl<number | null> | number | null;
	inventory_item_info: FormControl<InventoryMasterInventoryItemViewModel | null> | InventoryMasterInventoryItemViewModel | null;
}

export class CorpPharmacyItemForm implements ICorpPharmacyItemForm {
	item_id = new FormControl<string | null>(null, { validators: [Validators.required],	nonNullable: true});
	item_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	item_name_local = new FormControl<string | null>(null);
	search_keyword = new FormControl<string[] | null>([], {});
	generic_name = new FormControl<number[] | null>([], {});
	generic_name_local = new FormControl<string[] | null>([], {});
	trade_name = new FormControl<string | null>(null);
	trade_name_local = new FormControl<string | null>(null);
	strength = new FormControl<number | null>(null, { validators: [Validators.pattern(NUMBER_REGEXP)] });
	strength_unit = new FormControl<number | null>(null);
	dosage_form = new FormControl<number | null>(null);
	item_source = new FormControl<string | null>("local");
	indication = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	indication_local = new FormControl<string | null>(null);
	special_note = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	special_note_local = new FormControl<string | null>(null);
	pharmaceutical_properties = new FormControl<string | null>(null);
	pharmaceutical_properties_local = new FormControl<string | null>(null);
	description = new FormControl<string | null>(null);
	description_local = new FormControl<string | null>(null);
	order_confirm_text_status = new FormControl<number | boolean | null>(false);
	order_confirm_text = new FormControl<string | null>(null);
	order_note = new FormControl<string | null>(null);
	item_in_hospital = new FormControl<string | boolean | null>(null);
	is_active = new FormControl<string | boolean | null>(true);
	active_status_note = new FormControl<string | null>(null);
	start_date = new FormControl<string | null>(getCurrentLocalDateTime());

	uploaded_image = new FormControl<string | null>(null);
	uploaded_qr_code = new FormControl<string | null>(null);
	qr_code_refers_to = new FormControl<string | null>(null);
	web_site_url = new FormControl<string | null>(null);

	prescription_templates = new FormGroup<PrescriptionTemplateForm>(new PrescriptionTemplateForm());

	maximum_dispensing_quantity = new FormControl<number | null>(0, { validators: [Validators.pattern(NUMBER_REGEXP)] });
	maximum_dispensing_unit = new FormControl<number | null>(null);
	maximum_duration = new FormControl<number | null>(0, { validators: [Validators.pattern(NUMBER_REGEXP)] });
	duration_unit = new FormControl<number | null>(null);

	no_remedication = new FormControl<string | boolean | null>(null);
	check_history_status = new FormControl<string | boolean | null>(null);
	check_history_alert = new FormControl<number | null>(null);
	check_history = new FormControl<number | null>(null, { validators: [Validators.min(1)] });
	check_history_unit = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	alert_condition_status = new FormControl<number | null>(1);
	image_Ids = new FormControl<any>(null);
	drug_category = new FormControl<number | null>(null);
	drug_sub_category = new FormControl<number | null>(null);
	drug_family = new FormControl<number | null>(null);
	drug_type = new FormControl<number | null>(null);
	formulary_system = new FormControl<number | null>(null);
	drug_control_type = new FormControl<number | null>(null);

	permission_control = new FormControl<string | boolean | null>(null);
	had_status = new FormControl<string | boolean | null>(null);
	pharmacokinetics = new FormControl<string | null>(null);
	had_dosage_description = new FormControl<string | null>(null);
	notify_ordering_person = new FormControl<string | null>(null);
	had_attachment = new FormControl<string | null>(null);
	due_status = new FormControl<string | boolean | null>(null);
	due_form_name = new FormControl<string | null>(null);
	due_file = new FormControl<any>([]);
	image_files = new FormControl<any>([]);
	qr_file = new FormControl<any>([]);
	child_status = new FormControl<string | boolean | null>(null);
	child_min_age = new FormControl<number | null>(0);
	child_minimum_age_unit = new FormControl<number | null>(null);
	child_max_age = new FormControl<number | null>(0);
	child_maximum_age_unit = new FormControl<number | null>(null);

	sex_status = new FormControl<string | boolean | null>(null);
	sex = new FormControl<number | null>(0);
	pregnancy_and_lactation_status = new FormControl<string | boolean | null>(null);
	alert_message = new FormControl<string | null>(null);
	g6pd_status = new FormControl<string | boolean | null>(null);

	tmt_tp = new FormControl<string | null>(null);
	tmt_gp = new FormControl<string | null>(null);
	ahfs = new FormControl<string | null>(null);
	price = new FormControl<number | null>(null);
	pricing_id = new FormControl<number | null>(null);
	id = new FormControl<number | null>(null);

  inventory_item_id = new FormControl<number | null>(null, { validators: [Validators.required],	nonNullable: true});
  inventory_item_name = new FormControl<number | null>(null, { validators: [Validators.required],	nonNullable: true});
  inventory_item_info =  new FormControl<InventoryMasterInventoryItemViewModel | null>(null, { 	validators: [Validators.required] });
}

export class CorpPharmacyItemFormModal implements ICorpPharmacyItemForm {
	qr_code_refers_to: string;
	id?: number;
	item_id: string;
	item_name: string;
	item_name_local: string;
	search_keyword: string[];

	generic_name: number[];
	generic_name_local: string[];
	trade_name: string;
	trade_name_local: string;
	strength: number;
	strength_unit: number;
	dosage_form: number;
	item_source: string;
	indication: string;
	indication_local: string;
	special_note: string;
	special_note_local: string;
	pharmaceutical_properties: string;
	pharmaceutical_properties_local: string;
	description: string;
	description_local: string;
	order_confirm_text_status: number | boolean;
	order_confirm_text: string;
	item_in_hospital: string | boolean;
	is_active: boolean;
	start_date: string;
	active_status_note: string;
	order_note: string;
	uploaded_image: string;
	uploaded_qr_code: string;
	web_site_url: string;

	prescription_templates: IPrescriptionTemplate;

	maximum_dispensing_quantity: number;
	maximum_dispensing_unit: number;
	maximum_duration: number;
	duration_unit: number;
	due_file: any[];
	image_files: any[];
	qr_file: any[];
	no_remedication: string | boolean;
	check_history_status: string | boolean;
	check_history_alert: number;
	check_history: number;
	check_history_unit: number;
	alert_condition_status: number;

	drug_category: number;
	drug_sub_category: number;
	drug_family: number;
	drug_type: number;
	formulary_system: number;
	drug_control_type: number;

	permission_control: string | boolean;
	had_status: string | boolean;
	pharmacokinetics: string;
	had_dosage_description: string;
	notify_ordering_person: string;
	had_attachment: string;
	due_status: string | boolean;
	due_form_name: string;

	child_status: string | boolean;
	child_min_age: number;
	child_minimum_age_unit: number;
	child_max_age: number;
	child_maximum_age_unit: number;
	image_Ids: any;
	sex_status: string | boolean;
	sex: number;
	pregnancy_and_lactation_status: string | boolean;
	alert_message: string;
	g6pd_status: string | boolean;

	tmt_tp: string;
	tmt_gp: string;
	ahfs: string;
	price?: number;
	pricing_id?: number | null;

  inventory_item_id: number;
  inventory_item_name: number;
  inventory_item_info: InventoryMasterInventoryItemViewModel;

	static mapFromViewModel(viewData: CorpPharmacyItemViewModel): CorpPharmacyItemFormModal {
		let formData = new CorpPharmacyItemFormModal();
		formData.qr_code_refers_to = viewData.qr_code_refers_to;
		formData.id = viewData.id;
		formData.item_id = viewData.item_id;
		formData.item_name = viewData.item_name;
		formData.item_name_local = viewData.item_name_local;
		formData.search_keyword = viewData.search_keyword;
		formData.generic_name = viewData.generic_name?.map(row => row.id) ?? null;
		formData.generic_name_local = viewData.generic_name_local;
		formData.trade_name = viewData.trade_name;
		formData.trade_name_local = viewData.trade_name_local;
		formData.strength = viewData.strength;
		formData.strength_unit = viewData.strength_unit;
		formData.dosage_form = viewData.dosage_form_obj.id;
		formData.item_source = viewData.item_source;
		formData.indication = viewData.indication;
		formData.indication_local = viewData.indication_local;
		formData.special_note = viewData.special_note;
		formData.special_note_local = viewData.special_note_local;
		formData.pharmaceutical_properties = viewData.pharmaceutical_properties;
		formData.pharmaceutical_properties_local = viewData.pharmaceutical_properties_local;
		formData.description = viewData.description;
		formData.description_local = viewData.description_local;
		formData.order_confirm_text_status = viewData.order_confirm_text_status === "Y" ? true : false;
		formData.order_confirm_text = viewData.order_confirm_text;
		formData.item_in_hospital = viewData.item_in_hospital === "Y" ? true : false;
		formData.is_active = Boolean(viewData.is_active);
		formData.start_date = parseDate(viewData.start_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.active_status_note = viewData.active_status_note;
		formData.order_note = viewData.order_note;
		formData.web_site_url = viewData.web_site_url;
		formData.maximum_dispensing_quantity = viewData.maximum_dispensing_quantity;
		formData.maximum_dispensing_unit = viewData.max_dispensing_unit_obj.id;
		formData.maximum_duration = Number(viewData.maximum_duration);
		formData.check_history_status = viewData.check_history_status === "Y" ? true : false;
		formData.check_history_alert = viewData.check_history_alert;
		formData.check_history = viewData.check_history;
		formData.check_history_unit = viewData.check_history_unit;
		formData.alert_condition_status = viewData.alert_condition_status;
		formData.drug_category = viewData.category_obj.id;
		formData.drug_sub_category = viewData.sub_category_obj.id;
		formData.drug_family = viewData.drug_family_obj.id;
		formData.drug_type = viewData.drug_type_obj.id;
		formData.formulary_system = viewData.formulary_system_obj.id;
		formData.drug_control_type = viewData.drug_control_type_obj.id;
		formData.permission_control = viewData.permission_control === "Y" ? true : false;
		formData.had_status = viewData.had_status === "Y" ? true : false;
		formData.pharmacokinetics = viewData.pharmacokinetics;
		formData.had_dosage_description = viewData.had_dosage_description;
		formData.notify_ordering_person = viewData.notify_ordering_person;
		formData.due_status = viewData.due_status === "Y" ? true : false;
		formData.due_form_name = viewData.due_form_name;
		formData.child_status = viewData.child_status === "Y" ? true : false;
		formData.child_min_age = viewData.child_min_age;
		formData.child_minimum_age_unit = viewData.child_minimum_age_unit;
		formData.child_max_age = viewData.child_max_age;
		formData.child_maximum_age_unit = viewData.child_maximum_age_unit;
		formData.sex_status = viewData.sex_status === "Y" ? true : false;
		formData.sex = viewData.sex;
		formData.pregnancy_and_lactation_status = viewData.pregnancy_and_lactation_status === "Y" ? true : false;
		formData.alert_message = viewData.alert_message;
		formData.g6pd_status = viewData.g6pd_status === "Y" ? true : false;
		formData.tmt_tp = viewData.tmt_tp;
		formData.tmt_gp = viewData.tmt_gp;
		formData.ahfs = viewData.ahfs;
		formData.price = viewData.pricing.opd_price;
		formData.pricing_id = viewData.pricing.id;
		formData.due_file = viewData.images_obj.filter((file: IBucketAttachment) => file.type === "due");
		formData.image_files = viewData.images_obj.filter((file: IBucketAttachment) => file.type === "image");
		formData.qr_file = viewData.images_obj.filter((file: IBucketAttachment) => file.type === "qr");
		formData.prescription_templates = viewData.prescription_templates;
    formData.inventory_item_id = viewData.inventory_item_info.id;
    formData.inventory_item_name = viewData.inventory_item_info.id;
    formData.inventory_item_info = viewData.inventory_item_info;

		return formData;
	}
}

interface IPharmacyIntakeOptionsForm {
	id: FormControl<number | null> | number | null;
	intake: FormControl<number | null> | number | null;
	options: FormControl<number[] | null> | number[] | null;
}

export class PharmacyIntakeOptionsForm implements IPharmacyIntakeOptionsForm {
	id = new FormControl<number | null>(null);
	intake = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	options = new FormControl<number[] | null>([], { validators: [Validators.required], nonNullable: true });
}

export class PharmacyIntakeOptionsFormModel implements IPharmacyIntakeOptionsForm {
	id: number;
	intake: number;
	options: number[];

	static mapFromViewModel(viewData: IPharmacyIntakeOptions): PharmacyIntakeOptionsFormModel {
		const formData = new PharmacyIntakeOptionsFormModel();

		formData.id = viewData.id;
		formData.intake = viewData.intake;
		formData.options = viewData.options;

		return formData;
	}
}

interface IPrescriptionForm {
	id: FormControl<number | null> | number | null;
	prescription_code: FormControl<string | null> | string | null;
	prescription_code_id: FormControl<number | null> | number | null;
	route: FormControl<number | null> | number | null;
	action: FormControl<number | null> | number | null;
	dispensing_quantity: FormControl<number | null> | number | null;
	dispensing_unit: FormControl<number | null> | number | null;
	dispense_every: FormControl<string | null> | string | null;
	frequency: FormControl<number | null> | number | null;
	pharmacy_intake_options: FormGroup<PharmacyIntakeOptionsForm> | PharmacyIntakeOptionsFormModel;
	prescription_conditions: FormArray<FormGroup<PrescriptionConditionForm>> | PrescriptionConditionFormModel[] | null;
	frequency_obj?: FormControl<IFrequency | null> | IFrequency  | null;
}

export class PrescriptionForm implements IPrescriptionForm {
	id = new FormControl<number | null>(null);
	prescription_code = new FormControl<string | null>(null);
	prescription_code_id = new FormControl<number | null>(null);
	route = new FormControl<number | null>(null);
	action = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	dispensing_quantity = new FormControl<number | null>(null, {
		validators: [Validators.required, Validators.pattern(NUMBER_REGEXP)],
		nonNullable: true
	});
	dispensing_unit = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	dispense_every = new FormControl<string | null>(null, { validators: [Validators.pattern(NUMBER_REGEXP)] });
	frequency = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	pharmacy_intake_options = new FormGroup<PharmacyIntakeOptionsForm>(new PharmacyIntakeOptionsForm());
	prescription_conditions = new FormArray<FormGroup<PrescriptionConditionForm>>([]);
	frequency_obj? = new FormControl<IFrequency | null>(null);
}

export class PrescriptionFormModel implements IPrescriptionForm {
	id: number;
	prescription_code: string;
	prescription_code_id: number;
	route: number;
	action: number;
	dispensing_quantity: number;
	dispensing_unit: number;
	dispense_every: string;
	frequency: number;
	frequency_obj?: IFrequency | null;
	pharmacy_intake_options: IPharmacyIntakeOptions;
	prescription_conditions: IPrescriptionCondition[];

	static mapFromViewModel(viewData: IPrescription): PrescriptionFormModel {
		const formData = new PrescriptionFormModel();

		formData.id = viewData.id;
		formData.prescription_code = viewData.prescription_code;
		formData.prescription_code_id = viewData.prescription_code_id;
		formData.route = viewData.route;
		formData.action = viewData.action;
		formData.dispensing_quantity = viewData.dispensing_quantity;
		formData.dispensing_unit = viewData.dispensing_unit;
		formData.frequency = viewData.frequency;
		formData.dispense_every = viewData.dispense_every ?? "";
		formData.pharmacy_intake_options = viewData.pharmacy_intake_options;
		formData.prescription_conditions = viewData.prescription_conditions;
		formData.frequency_obj = viewData?.frequency_obj;

		return formData;
	}
}

interface IPrescriptionTemplateForm {
	id: FormControl<number | null> | number | null;
	same_as_opd: FormControl<boolean | null> | boolean | null;
	opd_prescription: FormGroup<PrescriptionForm> | PrescriptionFormModel;
	ipd_prescription: FormGroup<PrescriptionForm> | PrescriptionFormModel;
}

export class PrescriptionTemplateForm implements IPrescriptionTemplateForm {
	id = new FormControl<number | null>(null);
	same_as_opd = new FormControl<boolean | null>(false);
	opd_prescription = new FormGroup<PrescriptionForm>(new PrescriptionForm());
	ipd_prescription = new FormGroup<PrescriptionForm>(new PrescriptionForm());
}

export class PrescriptionTemplateFormModel implements IPrescriptionTemplateForm {
	id: number;
	same_as_opd: boolean;
	opd_prescription: IPrescription;
	ipd_prescription: IPrescription;

	static mapFromViewModel(viewData: IPrescriptionTemplate): PrescriptionTemplateFormModel {
		const formData = new PrescriptionTemplateFormModel();

		formData.id = viewData.id;
		formData.same_as_opd = viewData.same_as_opd;
		formData.opd_prescription = viewData.opd_prescription;
		formData.ipd_prescription = viewData.ipd_prescription;

		return formData;
	}
}

interface IPrescriptionConditionForm {
	// id: FormControl<number | null> | number | null;
	condition: FormControl<string | null> | string | null;
	condition_local: FormControl<string | null> | string | null;
	position: FormControl<string | null> | string | null;
	field: FormControl<string | null> | string | null;
	income_type: FormControl<string | null> | string | null;
}

export class PrescriptionConditionForm implements IPrescriptionConditionForm {
	// id = new FormControl<number | null>(null);
	condition = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	condition_local = new FormControl<string | null>(null);
	position = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	field = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	income_type = new FormControl<string | null>(null);
}

export class PrescriptionConditionFormModel implements IPrescriptionConditionForm {
	// id: number;
	condition: string;
	condition_local: string;
	position: string;
	field: string;
	income_type: string;

	static mapFromViewModel(viewData: IPrescriptionCondition): PrescriptionConditionFormModel {
		const formData = new PrescriptionConditionFormModel();

		// formData.id = viewData.id;
		formData.condition = viewData.condition;
		formData.condition_local = viewData.condition_local;
		formData.position = viewData.position;
		formData.field = viewData.field;
		formData.income_type = viewData.income_type;

		return formData;
	}
}
