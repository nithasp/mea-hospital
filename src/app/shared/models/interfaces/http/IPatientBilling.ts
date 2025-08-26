import { IEnumData } from "./IEnumData";

export interface IPatientBilling {
  bill_id: number;
  total_amount: number;
  discount_amount: number;
  round_off_amount: number;
  billable_amount: number;
  patient_id: number;
  visit_id: number;
  station_uuid: string;
  status: IEnumData;
  deposit_amount: number;
  balance_amount: number;
  outstanding_status: IEnumData;
  outstanding_amount: number;
  cashier_name: string;
  payment_area: string;
  outstanding_done_by: string;
  outstanding_reason: string;
  outstanding_date: string;
}
