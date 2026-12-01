import { IPDPharmacyCategoryEnum } from '@shared/enums/phamracy-ipd.enum';
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IIPDPharmacyPatientOrder } from "../interfaces/http/IipdPharmacyPatientOrder";
import { AdmitRequestWardInfo } from '../interfaces/http/IAdmitRequest';
import { IPatientOrderAlert } from '../interfaces/http/IPatientOrderCheckHistory';
export class IPDPharmacyPatientOrderViewModel extends ConcurrencyRequestV2 {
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
static mapFromHttpModel(httpData: IIPDPharmacyPatientOrder): any {
  const viewData = new IPDPharmacyPatientOrderViewModel();
  viewData.ward = httpData.ward;
  viewData.admission_number = httpData.admission_number;
  viewData.patient_id = httpData.patient_id;
  viewData.patient_uuid = httpData.patient_uuid;
  viewData.patient_name = httpData.patient_name;
  viewData.visit_id = httpData.visit_id;
  viewData.visit_uuid = httpData.visit_uuid;
  viewData.doctor_name = httpData.doctor_name;
  viewData.outlet_id = httpData.outlet_id;
  viewData.generated_orders = httpData.generated_orders;
  viewData.is_stats_present = httpData.is_stats_present;
  viewData.contains_new_orders = httpData.contains_new_orders;
  viewData.patient_order_items_medications = httpData.patient_order_items_medications;
  viewData.patient_order_items_supplies = httpData.patient_order_items_supplies;
  viewData.alert_responses = httpData.alert_responses;
  viewData.admission_id =httpData.admission_id

return viewData;
}
}