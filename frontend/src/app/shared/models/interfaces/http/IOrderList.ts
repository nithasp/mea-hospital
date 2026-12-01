import { IPatientOrderCustomFormInterface } from "@shared/models/forms/patient-order-custom.form";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IIPDDoctorPatientList } from "./IIPDDoctorPatientList";
import { IOnBehalf } from "./IOnBehalf";
import { IPatientOrder } from "./IPatientOrder";
import { IPatientOrderLab } from "./IPatientOrderLab";
import { IPatientOrderMedication } from "./IPatientOrderMedication";
import { IPatientOrderNutrition } from "./IPatientOrderNutrition";
import { IPatientOrderProcedure } from "./IPatientOrderProcedure";
import { IPatientOrderRadiology } from "./IPatientOrderRadiology";
import { IPatientOrderSupply } from "./IPatientOrderSupply";
import { ISeverityEnum } from "./ISeverityEnum";
import { IEnumV2 } from "../base/IEnumV2";

export interface IPatientWorkListOrder extends IPatientOrder {
	station_uuid: string;
	station_name: string;
	order_status: string;
	radiology: IRadiologyOrderList[];
	lab: ILabOrderList[];
	service: IProcedureServiceList[];
	supply: any[];
	medication: IMedicationOrderList[];
	nutrition: INutritionMealList[];
	customs: IPatientOrderCustomFormInterface[];
	auto_charge: IAutoChargeList[];
	favorite_name: any;
	is_favorite: boolean;
	patient_admission: IIPDDoctorPatientList;
}

export interface IRadiologyOrderList extends IPatientOrderRadiology {
	order_type: IEnumV2;
	start_date_time: string;
	end_date_time: string;
	off_date_time: string;
	off_by: string;
	is_opd_order: boolean;
	is_on_behalf: boolean;
	note: string;
	parent_order_no: number;
	acknowledge_status: number;
	radiology_test_status: number;
}

export interface ILabOrderList extends IPatientOrderLab {
	order_type: IEnumV2;
	start_date_time: string;
	end_date_time: string;
	off_date_time: string;
	off_by: string;
	is_opd_order: boolean;
	note: string;
	parent_order_no: number;
	is_active: number;
	turn_around_unit_name: string;
	acknowledge_status: number;
	lab_test_status: number;
	// on_behalf:
}

export interface IMedicationOrderList extends IPatientOrderMedication {
	order_type: IEnumV2;
	start_date_time: string;
	end_date_time: string;
	off_date_time: string;
	off_by: string;
	is_opd_order: boolean;
	note: string;
	parent_order_no: number;
	is_active: number;
	turn_around_unit_name: string;
	acknowledge_status: number;
	check_in_by: string;
	check_in_status: string;
	check_in_staff_name: string;
	check_in_staff_uuid: string;
  on_behalf?:IOnBehalf;
  parent_order_date_time:string;
}

export interface IProcedureServiceList extends IPatientOrderProcedure {
  is_cancelled: boolean;
	order_type: IEnumV2;
	start_date_time: string;
	end_date_time: string;
	item_name: string;
	order_by: string;
	assign_to: string;
	qty: string;
	note: string;
	status: string;
	acknowledge_status?: number;
	service_done_status?: number;
  cancel_reason: string;
}

export interface INutritionMealList extends IPatientOrderNutrition {
	order_type: IEnumV2;
	start_date_time: string;
	end_date_time: string;
	item_name: string;
	meal_group: IEnumV2;
	meal_sub_group: IEnumV2;
	order_by: string;
	note: string;
	acknowledge_status?: number;
  is_off: number;
  off_by: string;
  off_date_time: string;
}

export interface ICustomList extends IConcurrencyRequestV2  {
  order_type: IEnumV2;
	start_date_time: string;
	end_date_time: string;
	order_by: string;
	assign_to: string;
	note: string;
	acknowledge_status?: number;
  is_off: number
  off_date_time: string;
  off_by: string
  is_opd_order: boolean
  is_on_behalf: boolean
  special_request: string
  nurse_uuid: string
  doctor_uuid: string
  order_item_status: string
  severity: ISeverityEnum
  instruction: string
  is_favourite: number
  staff_uuid: string
  staff_name: string
  order_item_id:string;
}

export interface IAutoChargeList extends IConcurrencyRequestV2 {
	order_date_time: any;
	start_date_time: string;
	type: any;
	charge_type: string;
	charge_details: number;
	note: string;
	acknowledge_status?: number;
}

export interface ISupplyOrderList extends IPatientOrderSupply {
	order_type: IEnumV2;
	start_date_time: string;
	end_date_time: string;
	item_name: string;
	order_by: string;
	qty: string;
	note: string;
	price: number;
	acknowledge_status: number;
}


