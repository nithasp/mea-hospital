import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IPharmacyOrderMedication } from "./IPharmacyOrderMedication";
import { IPharmacyOrderSupply } from "./IPharmacyOrderSupply";

export interface IPharmacyOrderSlip extends IConcurrencyRequestV2 {
  patient_order_id: number;
  outlet_id: number;
  payer_type: string;
  pickup_date: string;
  pickup_time: string;
  visit_id: number;
  patient_id: number;
  patient_name: string;
  patient_uuid: string;
  visit_uuid: string;
  doctor_id: string;
  doctor_name: string;
  order_date: string;
  dob: string;
  hospital_uuid: string;
  station_uuid: string;
  hospital_name: string;
  station_contact: string;
  patient_order_items_medication_list: IPharmacyOrderMedication[];
  patient_order_items_supply_list: IPharmacyOrderSupply[];
  alert_responses: string;

}