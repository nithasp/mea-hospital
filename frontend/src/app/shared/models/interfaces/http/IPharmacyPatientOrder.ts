import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IPatientOrderAlert } from "./IPatientOrderCheckHistory";
import { IPharmacyOrderMedication } from "./IPharmacyOrderMedication";
import { IPharmacyOrderSupply } from "./IPharmacyOrderSupply";

export interface IPharmacyPatientOrder extends IConcurrencyRequestV2 {
  patient_order_id: number;
  outlet_id: number;
  payer_type: string;
  pickup_date: string;
  pickup_time: string;
  visit_id: number;
  patient_id: number;
  patient_name: string;
  doctor_id: number;
  doctor_name: string;
  order_date: string;
  dob: string;
  patient_order_items_medication_list: IPharmacyOrderMedication[];
  patient_order_items_supply_list: IPharmacyOrderSupply[];
  patient_order_items_medications: IPharmacyOrderMedication[];
  patient_order_items_supplies: IPharmacyOrderSupply[];
  alert_responses: IPatientOrderAlert[];
}
