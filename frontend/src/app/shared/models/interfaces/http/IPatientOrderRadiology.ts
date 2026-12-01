import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { ICorpRadiologyItem } from "./ICorpRadiologyItem";
import { IEnumData } from "./IEnumData";
import { IModalityType } from "./IModalityType";
import { IActiveMedicalPackage } from "./IPatientActiveMedicalPackage";
import { ISeverityEnum } from "./ISeverityEnum";

export interface IPatientOrderRadiology extends IConcurrencyRequestV2 {
	order_id: number;
	order_item_id: number;
	instruction: string;
	instruction_local: string;
	order_item_status: string;
	price: number;
	order_reason: string;
	order_alert: number;
	modality: IModalityType;
	severity: ISeverityEnum;
	radiology_id: ICorpRadiologyItem;
	ipd_order_type: string | any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	end_date_time?: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	on_behalf?: any;
	order_type: IEnumData;
	type: string;
	isOpd?: boolean;
	is_off: number;
	off_by: string;
	off_by_name: string | null;
	off_date_time: string;
	start_date_time: string;
	note: string;
	self_pay: boolean;
	item_opd_price: number;
	item_ipd_price: number;
	ipd_reimbursement_price: number;
	opd_reimbursement_price: number;
	billing_status?: IEnumData;
	cancel_reason?: string;
	radiology_item_unit_price?: number;
	radiology_item_quantity?: number;
  patient_medical_package_items?: IActiveMedicalPackage;
}
