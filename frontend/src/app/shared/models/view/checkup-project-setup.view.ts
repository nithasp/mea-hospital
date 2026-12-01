import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IcheckupProjectSetup, IMedicalPackage, IProjectSetupCheckUpList } from "../interfaces/http/IcheckupProjectSetup";
import { formatLocalDateTime, parseDate } from "@shared/functions/date.functions";
import {
	DATE_PAYLOAD_FORMAT,
	DAYJS_DATE_FORMAT,
  DATETIME_DISPLAY_FORMAT
} from "@shared/constants/date-time";
import { ISapDepartment } from "../interfaces/http/ISapEmployees";
import { SapDepartmentViewModel } from "./sap-employee-view";

export class checkupProjectSetupViewModel extends ConcurrencyRequestV2 {

  project_id: string;
  project_name: string;
  project_start_date: string;
  project_end_date: string;
  project_start_date_formatted: string;
  project_end_date_formatted: string;
  project_medical_packages: checkupProjectSetupMedicalPackageViewModel[];

	static mapFromHttpModel(httpData: IcheckupProjectSetup): checkupProjectSetupViewModel {
		const viewData = new checkupProjectSetupViewModel();

		viewData.id = httpData?.id;
		viewData.is_active = httpData?.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.created_by = httpData?.created_by;
		viewData.created_by_name = httpData?.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData?.updated_by;
		viewData.updated_by_name = httpData?.updated_by_name;
    viewData.project_id = httpData?.project_id;
    viewData.project_name = httpData?.project_name;
    viewData.project_start_date = httpData?.project_start_date;
    viewData.project_end_date = httpData?.project_end_date;
    viewData.project_start_date_formatted = httpData?.project_start_date ? parseDate(httpData?.project_start_date, DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT): "";
    viewData.project_end_date_formatted = httpData?.project_end_date ? parseDate(httpData?.project_end_date, DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT): "";
    viewData.project_medical_packages = httpData?.medical_packages?.map(res => checkupProjectSetupMedicalPackageViewModel.mapFromHttpModel(res)) ?? [];

		return viewData;
	}
}


export class checkupProjectSetupMedicalPackageViewModel extends ConcurrencyRequestV2 {
  
  item_id: string;
  package_name: string;
  package_name_th: string;
  employee_count: number;

  static mapFromHttpModel(httpData: IMedicalPackage) : checkupProjectSetupMedicalPackageViewModel {
    const viewData = new checkupProjectSetupMedicalPackageViewModel();
    viewData.id = httpData.id;
    viewData.is_active = httpData.is_active;
    viewData.item_id = httpData.item_id;
    viewData.package_name = httpData.package_name;
    viewData.package_name_th = httpData.package_name_th;
    viewData.employee_count = httpData.employee_count;
    return viewData;
  }
}

export class ProjectSetupCheckUpListViewModel extends ConcurrencyRequestV2 {
	project_id: number;
	medical_package_id: number;
	department_details: ISapDepartment;
	employee_count: number;
	visit_count: number;
	lab_count: number;
	x_ray_count: number;

	static mapFromHttpModel(httpData: IProjectSetupCheckUpList): ProjectSetupCheckUpListViewModel {
		const viewData = new ProjectSetupCheckUpListViewModel();
		viewData.id = httpData.id;
		viewData.project_id = httpData.project_id;
		viewData.medical_package_id = httpData.medical_package_id;
		viewData.department_details = SapDepartmentViewModel.mapFromHttpModel(httpData.department_details);
		viewData.employee_count = httpData.employee_count;
		viewData.visit_count = httpData.visit_count;
		viewData.lab_count = httpData.lab_count;
		viewData.x_ray_count = httpData.xray_count;

		return viewData;
	}
}
