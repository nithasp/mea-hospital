import { IEnumData } from "./IEnumData";
import { IPatientOrderAlert } from "./IPatientOrderCheckHistory";
import { IPatientMedication } from "./IPatientOrderMedication";
import { IPatientOrderOutlet } from "./IPatientOrderOutlet";

export interface IPharmacyOrderMedication extends IPatientMedication {
  return_reason: string;
  return_quantity: number;
  old_outlet: IPatientOrderOutlet;
  start_date_time: string;
  end_date_time: string;
  is_off: string;
  off_date_time: string;
  off_by: string;
  off_by_name: string | null;
  on_behalf: string;
  pharmacy_status: IEnumData;
  medication_item_quantity: number;
  can_revert_or_cancel: boolean;
  self_pay: boolean;
  ipd_reimbursement_price: number;
  item_ipd_price : number;
  opd_reimbursement_price: number;
  item_opd_price : number;
  cancel_reason :string

}
