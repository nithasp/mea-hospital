import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { AdmitRequestWardInfo } from "./IAdmitRequest";
import { IPatientOrderAlert } from "./IPatientOrderCheckHistory";

export interface IIPDPharmacyPatientOrder extends IConcurrencyRequestV2 {
  ward: AdmitRequestWardInfo;
  admission_number: string;
  patient_id: string;
  patient_uuid: string;
  patient_name: string;
  visit_id: number;
  visit_uuid?: string;
  doctor_name?: string;
  outlet_id: number;
  generated_orders: string;
  is_stats_present: number;
  contains_new_orders: number;
  patient_order_items_medications: [];
  patient_order_items_supplies: [];
  alert_responses: IPatientOrderAlert[];
  admission_id : number;
}