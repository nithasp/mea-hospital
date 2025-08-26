export interface IdepositContent {
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  created_by: string;
  updated_by: string;
  deleted_by: string | null;
  created_by_name: string | null;
  updated_by_name: string | null;
  deleted_by_name: string | null;
  id: number;
  visit_id: string | null;
  visit_uuid: string | null;
  department_id: string | null;
  department_name: string | null;
  patient_id: string;
  patient_uuid: string | null;
  deposit_amount: number;
  reference_number: string;
  deposit_status: IdepositStatus;
  created_date_time: string;
  deparment_uuid: string | null;
}

export interface IdepositStatus {
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
  created_by: string | null;
  updated_by: string | null;
  deleted_by: string | null;
  created_by_name: string | null;
  updated_by_name: string | null;
  deleted_by_name: string | null;
  id: number;
  name: string;
  sequence: number;
  enum_type: string;
  is_active: boolean;
}

export interface Ideposit {
  total_credit: number;
  text_credit: string;
  content: IdepositContent[];
  empty: boolean;
  number: number;
  size: number;
  first: boolean;
  total_elements:number
}



export interface DepositPayload {
  patient_id: string;
  visit_id:string;
  patient_uuid: string;
  visit_uuid: string;
  department_id: string;
  department_uuid: string;
  deposit_amount: number | null;
}
export interface cancelPayload {
  id: number;
  status: string;
  cancel_reason: string;
};
