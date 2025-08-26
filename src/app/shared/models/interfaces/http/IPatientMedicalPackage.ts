import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { ICorpLabItem } from "./ICorpLabItem";
import { ICorpPharmacyItem } from "./ICorpPharmacyItem";
import { ICorpRadiologyItem } from "./ICorpRadiologyItem";
import { ICorpServiceItem } from "./ICorpServiceItem";
import { ICorpSupplyItem } from "./ICorpSupplyItem";
import { IUnit } from "./IUnit";

export interface IPatientMedicalPackage {
	alert: string | null;
	medical_package: IMedicalPackage;
}

export interface IMedicalPackage extends IConcurrencyRequestV2 {
	item_id: string;
	search_keyword: string[];
	package_name: string;
	package_name_th: string;
	description_en: string;
	description_th: string;
	is_custom_price: boolean;
	active_date: string | null;
	order_notification_status: number;
	order_notification_message: string;
	check_history_status: number;
	check_history_day: number;
	check_history_unit: string | null;
	total_price: number;
	medical_package_items: IMedicalPackageItem[];
}

export interface IMedicalPackageItem extends IConcurrencyRequestV2 {
	lab: ILab[] | null;
	medication: IMedication[] | null;
	radiology: IRadiology[] | null;
	service: IService[] | null;
	supply: ISupply[] | null;
}

export interface ILab extends IConcurrencyRequestV2 {
	order_type: string;
	lab: ICorpLabItem;
	package_quantity: number;
	unit: IUnit;
	price: number;
}

export interface IMedication extends IConcurrencyRequestV2 {
	order_type: string;
	pharmacy_drug: ICorpPharmacyItem;
	package_quantity: number;
	dispensing_unit: IUnit;
	price: number;
}

export interface IRadiology extends IConcurrencyRequestV2 {
	order_type: string;
	radiology: ICorpRadiologyItem;
	package_quantity: number;
	unit: IUnit;
	price: number;
}

export interface IService extends IConcurrencyRequestV2 {
	order_type: string;
	service: ICorpServiceItem;
	package_quantity: number;
	unit: IUnit;
	price: number;
}

export interface ISupply extends IConcurrencyRequestV2 {
	order_type: string;
	supply: ICorpSupplyItem;
	package_quantity: number;
	unit: IUnit;
	price: number;
}
