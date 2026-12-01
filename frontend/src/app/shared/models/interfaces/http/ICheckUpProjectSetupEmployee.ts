export interface IProjectSetupEmployee {
  id: number
  upload_id: string
  item_id: string
  employee_id: string
  name: number;
  last_name: number;
  examination_date: string;
  errors:string[];
  statusData:number;
  status:string | number;
  reason:string[];
  is_active:number;
}
