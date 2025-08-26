import { IProjectSetupEmployee } from "../interfaces/http/ICheckUpProjectSetupEmployee";

export class CheckupProjectSetupEmployeeViewModel{
  id: number
  upload_id: string
  item_id: string
  employee_id: string
  name: number;
  last_name: number;
  examination_date: string;
  errors:string[];
  status:number | string;
  reason:string[];
  is_active:number;

  static mapFromHttpModel(httpData: IProjectSetupEmployee): CheckupProjectSetupEmployeeViewModel {
		const viewData = new CheckupProjectSetupEmployeeViewModel();
    viewData.id = httpData?.id;
    viewData.upload_id = httpData?.upload_id;
    viewData.item_id = httpData?.item_id;
    viewData.employee_id = httpData?.employee_id;
    viewData.name = httpData?.name;
    viewData.last_name = httpData?.name;
    viewData.examination_date = httpData?.examination_date;
    viewData.errors = httpData?.errors;    
    viewData.status = (httpData?.status === 0 || httpData?.status === 'error') ? 'error': 'passed',
    viewData.reason = httpData?.reason;
    viewData.is_active = httpData?.is_active;
    return viewData;
  }
}
