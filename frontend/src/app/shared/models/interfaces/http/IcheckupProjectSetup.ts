import { IDataV2 } from "../base/IBaseV2";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { ISapDepartment } from "./ISapEmployees";

export interface IcheckupProjectSetup extends IConcurrencyRequestV2 {
  project_id: string
  project_name: string
  project_start_date: string
  project_end_date: string
  medical_packages: IMedicalPackage[]
}


export interface IMedicalPackage {
  id: number
  item_id: string
  package_name: string
  package_name_th: string
  is_active: number;
  employee_count: number;
}

export interface ICheckUpListDataV2<T> extends IDataV2<T> {
	employee_total: number;
	visit_total: number;
	lab_total: number;
	xray_total: number;
}
export interface IProjectSetupCheckUpList extends IConcurrencyRequestV2 {
	project_id: number;
	medical_package_id: number;
	department_details: ISapDepartment;
	employee_count: number;
	visit_count: number;
	lab_count: number;
	xray_count: number;
}