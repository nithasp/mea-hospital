import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

import { ICorpCatalogPrescriptionCode } from "./ICorpCatalogPrescriptionCode";
import {
	ICorpCatalogPrescriptionFrequency,
	ICorpCatalogPrescriptionIntakeForCode,
	ICorpCatalogPrescriptionRouteAction,
	IPatientOrderMedicationIntakeOptions
} from "./ICorpCatalogPrescriptionValue";
import { ICorpCatalogUnit } from "./ICorpCatalogUnit";
import { ICorpPharmacyItem } from "./ICorpPharmacyItem";
import { IBatchInfo } from "./IInventoryBatchNo";
import { IActiveMedicalPackage } from "./IPatientActiveMedicalPackage";
import { IPatientOrderOutlet, IPatientOrderStationOutlet } from "./IPatientOrderOutlet";

export interface IPatientOrderMedication extends IConcurrencyRequestV2 {
	order_item_id: number;
	medication_item_type: IEnumV2;
	drug_item_id: ICorpPharmacyItem;
	prescription_item: IMedicationPrescriptionTemplate[];
	outlet_id: IPatientOrderOutlet;
	price: number;
	order_alert: number;
	order_item_status: string;
	order_id: number;
	item_id: number;
	due_medication_request: IMedicationDueForm;
	order_reason: IAlertReason[];
	order_reason_obj: IAlertReason[];
	psychotropic_consent: string;
	narcotic_consent: string;
	drug_consent: string;
  ipd_order_type: string|any;
  ipd_start_date: string;
  ipd_start_time: string;
  ipd_end_date: string;
  ipd_note: string;
  ipd_doctor_uuid: string | null;
  ipd_is_on_behalf: boolean | null;
  on_behalf?:any;
  order_type: IEnumV2;
  // order_type?: {
  //   name: string;
  // };
  isOpd? : boolean;
  type: string;
  is_off: number;
  off_by: string;
  off_by_name: string | null;
  off_date_time: string;
  start_date_time: string;
  end_date_time?:string;
  note: string;
  pharmacy_status: IEnumV2;
  self_pay: boolean;
  item_opd_price: number;
  item_ipd_price : number;
  ipd_reimbursement_price: number;
  opd_reimbursement_price: number;
  cancel_reason?:string;
  parent_order_date_time:string
  billing_status?: IEnumV2;
  medication_item_quantity?: number;
  patient_medical_package_items?: IActiveMedicalPackage;
  non_formulary_item_status :string ;
  non_formulary_item_id :INonFormulary ;
  batch_infos: IBatchInfo[];
  station_detail: IPatientOrderStationOutlet;
  
}

export interface IPatientMedication extends IConcurrencyRequestV2 {
	order_item_id: number;
	medication_item_type: IEnumV2;
	drug_item_id: ICorpPharmacyItem;
	prescription_item: IMedicationPrescriptionTemplate[];
	outlet_id: IPatientOrderOutlet;
	price: number;
	order_alert: number;
	order_item_status: string;
	order_id: number;
	item_id: number;
	due_medication_request: IMedicationDueForm;
	order_reason: IAlertReason[];
	order_reason_obj: IAlertReason[];
	psychotropic_consent: string;
	narcotic_consent: string;
	drug_consent: string;
  ipd_order_type: string;
  ipd_start_date: string;
  ipd_start_time: string;
  ipd_end_date: string;
  ipd_note: string;
  ipd_doctor_uuid: string | null;
  ipd_is_on_behalf: boolean | null;
  order_type: {
    name: string;
  };
  isOpd? : boolean;
  type: string;
  non_formulary_item_status :string;
  non_formulary_item_id :INonFormulary;
  station_detail: IPatientOrderStationOutlet;
  
}

export interface IAlertReason {
	alert_type: string;
	order_reason: string;
}

export interface IMedicationDueForm {
	item_id: number;
	indication_reason: string;
	medical_dispensing_detail: IEnumV2;
	due_support_reasons: Array<{ support_id: IEnumV2; support_reason?: string }>;
	support_reason: string;
	due_consent: string;
}

export interface IMedicationPrescriptionTemplate {
	item_id: number;
	prescription_code_id: ICorpCatalogPrescriptionCode;
	route_action_id: ICorpCatalogPrescriptionRouteAction;
	intake_id: ICorpCatalogPrescriptionIntakeForCode;
	intake_options: IIntakeListObject[];
  intake_text_local: string;
  intake_text: string;
	frequency_id: ICorpCatalogPrescriptionFrequency;
	prescription_unit: ICorpCatalogUnit;
	prescription_quantity: number;
	dispense_every: number;
	medication_item_duration: number;
	medication_item_quantity: number;
	medication_item_unit: number;
	conditions: IMedicationPrescriptionCondition[];
  prescription_template: string;
}

interface IIntakeListObject {
	intake_option_id: IPatientOrderMedicationIntakeOptions;
	id: number;
}

export interface IMedicationPrescriptionCondition {
	condition: string;
	condition_local: string;
	position: string;
	field: string;
	income_type: string;
}

export interface INonFormulary {
	id: number;
	reason_id: string;
}
