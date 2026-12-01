import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { ICorpServiceItem } from "./ICorpServiceItem";
import { IEnumData } from "./IEnumData";

export interface IDentalTreatment extends IConcurrencyRequestV2 {
	service_id: ICorpServiceItem;
	service: ICorpServiceItem;
	quantity: number;
	tooth_and_areas: IToothAndArea[];
	status_id: IEnumData;
	visit_start_date: string;
	service_start_date: string;
	start_time: string;
	end_time: string;
	duration: string;
	doctor_id: number;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
	assigned_to_id: string;
	assigned_to_name: string;
	billing_status_id: IEnumData;
	price: number;
	note: string;
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	hospital_uuid: string;
	patient_type: IEnumData;
  timer_status: string;
}

export interface IToothAndArea extends IConcurrencyRequestV2 {
	name: string;
	area: IToothSurface[];
}

export interface IToothSurface extends IConcurrencyRequestV2 {
	surface_no: string;
	surface_name: string;
}
