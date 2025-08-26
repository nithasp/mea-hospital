import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IBucketAttachment } from "./IBucketAttachment";
import { ICategory, ISubCategory } from "./ICategory";
import { ICorpCatalogDosageForm } from "./ICorpCatalogDosageForm";
import { ICorpCatalogDrugControlType } from "./ICorpCatalogDrugControlType";
import { ICorpCatalogDrugFamily } from "./ICorpCatalogDrugFamily";
import { ICorpCatalogDrugType } from "./ICorpCatalogDrugType";
import { IGenericName } from "./IGenericName";
import { InventoryItemInfo } from "./IInventoryManual";
import { IInventoryMasterInventoryItem } from "./IInventoryMasterInventoryItem";
import { IInventoryItemInfo } from "./IInventoryStockBalance";

export interface ICorpPharmacyItem extends IConcurrencyRequestV2 {
	item_id: string;
	search_keyword: string[];
	item_name: string;
	item_name_local: string;
	generic_name: IGenericName[];
	generic_name_local: string[];
	trade_name: string;
	trade_name_local: string;
	indication: string;
	indication_local: string;
	special_note: string;
	special_note_local: string;
	description: string;
	description_local: string;
	pharmaceutical_properties: string;
	pharmaceutical_properties_local: string;
	item_source: string;
	strength: number;
	strength_unit: number;
	dosage_form: ICommonObject;
	order_confirm_text: string;
	order_confirm_text_status: string;
	item_in_hospital: string;
	start_date: string;
	qr_code_refers_to: string;
	web_site_url: string;
	prescription_templates: IPrescriptionTemplate;
	maximum_dispensing_quantity: number;
	maximum_duration: string;
	check_history: number;
	check_history_status: string;
	check_history_unit: number;
	drug_control_type: ICommonObject;
	formulary_system: ICommonObject;
	permission_control: string;
	had_status: string;
	had_dosage_description: string;
	due_status: string;
	due_form_name: string;
	pharmacokinetics: string;
	maximum_dispensing_unit: number;
	notify_ordering_person: string;
	child_status: string;
	child_minimum_age_unit: number;
	child_maximum_age_unit: number;
	child_min_age: number;
	child_max_age: number;
	sex: number;
	sex_status: string;
	g6pd_status: string;
	tmt_tp: string;
	tmt_gp: string;
	order_note: string;
	active_status_note: string;
	check_history_alert: number;
	pregnancy_and_lactation_status: string;
	alert_message: string;
	tmt: number[];
	ahfs: string;
	images_obj: IBucketAttachment[];
	strength_unit_obj: CorpPharmacyCatalogUnit;
	dosage_form_obj: ICorpCatalogDosageForm;
	drug_control_type_obj: ICorpCatalogDrugControlType;
	formulary_system_obj: ICommonObject;
	max_dispensing_unit_obj: CorpPharmacyCatalogUnit;
	check_history_time_unit_obj: ICommonObject;
	child_min_age_unit_obj: ICommonObject;
	child_max_age_unit_obj: ICommonObject;
	tmt_obj: ICommonObject;
	category_obj: ICategory;
	sub_category_obj: ISubCategory;
	drug_type_obj: ICorpCatalogDrugType;
	drug_family_obj: ICorpCatalogDrugFamily;
	income_type: ICommonObject;
	pricing: IPricing;
  inventory_item_info: IInventoryMasterInventoryItem;
}

export interface ICommonObject {
	id: number;
	name: string;
}
export interface IPrescriptionTemplate extends IConcurrencyRequestV2 {
	same_as_opd: boolean;
	opd_prescription: IPrescription;
	ipd_prescription: IPrescription;
}

export interface IPrescription extends IConcurrencyRequestV2 {
	prescription_code: string;
  prescription_template: string;
	prescription_code_id: number;
	route: number;
	route_obj: {
		id: string;
		route_name: string;
		route_name_local: string;
	};
	action: number;
	action_obj: {
		id: number;
		action_name: string;
		action_name_local: string;
	};
	dispensing_quantity: number;
	dispensing_unit: number;
	dispensing_unit_obj: {
		id: number;
		unit_english: string;
		unit_local: string;
	};
	dispense_every: string;
	frequency: number;
	frequency_obj: IFrequency;
	pharmacy_intake_options: IPharmacyIntakeOptions;
	intake_obj: {
		id: number;
		intake_name: string;
		intake_name_local: string;
	};
	options_obj: Array<{
		id: number;
		option_name: string;
		option_name_local: string;
	}>;
	prescription_conditions: IPrescriptionCondition[];
}

export interface IPharmacyIntakeOptions extends IConcurrencyRequestV2 {
	intake: number;
	options: number[];
}

export interface IPrescriptionCondition extends IConcurrencyRequestV2 {
	condition: string;
	condition_local: string;
	position: string;
	field: string;
	income_type: string;
}

export interface CorpPharmacyCatalogUnit {
	id: number;
	unit_english: string;
	unit_local: string;
}
export interface IPreviewCondition {
	title?: string;
	key?: string;
	local_key?: string;
	isEditable: boolean;
	value: string;
	local_value?: string;
	position?: string;
	field?: string;
	inEditMode?: boolean;
}

export interface IPricing {
	id: number;
	pharmacy_drug_id?: number;
	opd_price: number;
  cost_price?: number;
  base_price?: number;
  ipd_price?: number;
  income_type?: {id: number, english_name: string, regional_name: string};
  bill_number?: string;
  bill_code?: string;
  no_discount?: boolean;
  vat_applicable?: boolean;
  adp_type?: string;
  product_category_max?: string;
  adp_code?: string;
  fwf_item_code?: string;
  medical_expenses_sub_category?: string;
  treatment_cost_group?: string;
  ucef_code?: string;
  ucef_name?: string;
  state_item_code?: string;
  simb_category?: string;
  pricing_item_levels?: IPricingLevels[];
  updated_at?: string;
  updated_by_name?: string;
  inventory_price_status?: number;
  inventory_price?: number;
}

export interface IPricingLevels {
  id: number;
  opd_price: number;
  opd_discount: number;
  is_opd_cover: boolean;
  opd_reimburse: number;
  opd_reimburse_name: string;
  ipd_price: number;
  ipd_discount: number;
  is_ipd_cover: boolean;
  ipd_reimburse: number;
  ipd_reimburse_name: string;
  plan: IPlanDetails;
  updated_at?: string;
}

export interface IPlanDetails {
  plan_name: string;
  id: number;
  information: {company_name: string}
}

export interface IFrequency {
	id: number;
	frequency_name: string;
	frequency_name_local: string;
	quantity: number;
	frequency_time_obj?: Array<string> | null;
}
