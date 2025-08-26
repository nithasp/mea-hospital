import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IJavaPatientDetails, IJavaVisit } from "./IJavaVisit";
import { ILab, IMedication, IRadiology, IService, ISupply } from "./IPatientMedicalPackage";
import { IUnit } from "./IUnit";

export interface IPatientActiveMedicalPackage extends IConcurrencyRequestV2 {
	item_id: string;
	patient: IJavaPatientDetails;
	visit: IJavaVisit;
	search_keyword: string;
	package_name: string;
	package_name_th: string | null;
	description_en: string;
	description_th: string | null;
	is_custom_price: boolean;
	active_date: string | null;
	order_notification_status: string | null;
	order_notification_message: string | null;
	check_history_status: string | null;
	check_history_day: string | null;
	check_history_unit: string | null;
	billing_status: string | null;
	total_package_price: number;
	package_type: string | null;
	order_no: string | null;
	is_order_placed: number;
	package_complete_status: number;
	patient_medical_package_items: IActiveMedicalPackage[];
}

export interface IActiveMedicalPackage extends IConcurrencyRequestV2 {
	order_quantity: number;
	remaining_quantity: number;
	package_quantity: number;
	unit: IUnit;
	price: number;
	medical_package_order_type: string;
	lab: ILab | null;
	medication: IMedication | null;
	radiology: IRadiology | null;
	service: IService | null;
	supply: ISupply | null;
	is_cancelled: boolean | null;
}
