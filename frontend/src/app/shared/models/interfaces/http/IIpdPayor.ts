export interface IIpdPayor {
  patient_id: number; 
  patient_uuid: string;
  admission_id: number;
  admission_no: string; 
  admission_ref: string;
  visit_id: string; 
  visit_uuid: string;
  patient_name: string;
  admission_date: string;
  discharge_date: string | null; 
  payor_type_dto_list: IPayorTypeDTO[];
  plan_dtolist: IPlanDTO[];
  total_amount: number;
  hospital_name: string;
  self_pay: boolean;
}
export interface IPayorTypeDTO {
  id: number;
  company_id: string;
  company_name: string;
  company_name_local: string | null;
  type: string;
}

export interface IPlanDTO {
  plan_id: number;
  plan_name: string;
  plan_name_local: string | null;
  reimburse_model: string;
  plan_code: string;
  payment_by: string;
}

