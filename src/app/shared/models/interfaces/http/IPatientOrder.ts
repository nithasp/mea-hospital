import { IPatientOrderCustomFormInterface } from "@shared/models/forms/patient-order-custom.form";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

import { IPatientOrderLab } from "./IPatientOrderLab";
import { IPatientOrderMedication } from "./IPatientOrderMedication";
import { IPatientOrderNutrition } from "./IPatientOrderNutrition";
import { IPatientOrderProcedure } from "./IPatientOrderProcedure";
import { IPatientOrderRadiology } from "./IPatientOrderRadiology";
import { IPatientOrderSupply } from "./IPatientOrderSupply";
import { IPatientActiveMedicalPackage } from "./IPatientActiveMedicalPackage";

export interface IPatientOrder extends IConcurrencyRequestV2 {
  admission_id: number;
	order_no: number;
	patient_id: number;
	patient_uuid: string;
	doctor_id: number;
	doctor_uuid: string;
	patient_name: string;
	doctor_name: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	patient_type: string;
	order_status: string;
	order_date: string;
	hospital_uuid: string;
	organization_uuid: string;
	orderType?:string;
	radiology: IPatientOrderRadiology[];
	lab: IPatientOrderLab[];
	procedure: IPatientOrderProcedure[];
	service: IPatientOrderProcedure[];
	supply: IPatientOrderSupply[];
	medication: IPatientOrderMedication[];
	nutrition: IPatientOrderNutrition[];
  customs:IPatientOrderCustomFormInterface [];
	is_admission_order? : number;
  patient_admission: {
    doctor_name: string;
  }
  parent_order_date: string;
  patient_medical_package: IPatientActiveMedicalPackage;
}
