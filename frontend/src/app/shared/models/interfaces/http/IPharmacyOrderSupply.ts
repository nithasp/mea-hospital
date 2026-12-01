import { IEnumData } from "./IEnumData";
import { IPatientOrderOutlet } from "./IPatientOrderOutlet";
import { IPatientSupply } from "./IPatientOrderSupply";


export interface IPharmacyOrderSupply extends IPatientSupply {
  pharmacy_status: IEnumData;
  return_reason: string;
  return_quantity: number;
  old_outlet: IPatientOrderOutlet;
  start_date_time: string;
  end_date_time: string;
  is_off: string;
  off_date_time: string;
  off_by: string;
  on_behalf: string;
  supply_item_price: string;
  can_revert_or_cancel: boolean;
  self_pay: boolean;
  ipd_reimbursement_price: number;
  item_ipd_price : number;
  opd_reimbursement_price: number;
  item_opd_price : number;
  cancel_reason: string;
}
