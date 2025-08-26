import { IPatientOrderCustomFormInterface } from "@shared/models/forms/patient-order-custom.form";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IPatientOrderLab } from "./IPatientOrderLab";
import { IPatientOrderMedication } from "./IPatientOrderMedication";
import { IPatientOrderNutrition } from "./IPatientOrderNutrition";
import { IPatientOrderProcedure } from "./IPatientOrderProcedure";
import { IPatientOrderRadiology } from "./IPatientOrderRadiology";
import { IPatientOrderSupply } from "./IPatientOrderSupply";

export interface IPreOrder extends IConcurrencyRequestV2 {
	order_no: number;
	patient_id: number;
	patient_uuid: string;
	doctor_id: number;
	doctor_uuid: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	patient_type: string;
	order_status: string;
	order_date: string;
	hospital_uuid: string;
	organization_uuid: string;
	admit_order_placed?:string;
    
	radiology: IPatientOrderRadiology[];
	lab: IPatientOrderLab[];
	procedure: IPatientOrderProcedure[];
	service: IPatientOrderProcedure[];
	supply: IPatientOrderSupply[];
	medication: IPatientOrderMedication[];
  nutrition: IPatientOrderNutrition[];

	lab_item: IPatientOrderLab[];
	radiology_item: IPatientOrderRadiology[];
	customs: IPatientOrderCustomFormInterface[];
}
