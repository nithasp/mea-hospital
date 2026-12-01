import { checkupProjectSetupFormModel } from "../forms/checkup-project-setup.form";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { formatDate } from "@shared/functions";
import { SapEmployeeViewModel } from "../view/sap-employee-view";
export class checkupProjectSetupPayload {
	id?: number;
	is_active: number;
  project_name: string;
  project_end_date: string;
  project_start_date: string;
  medical_package_id: number[];

	static mapFromFormModel(formData: checkupProjectSetupFormModel): checkupProjectSetupPayload {
		const payload = new checkupProjectSetupPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
    payload.project_name = formData.project_name;
    payload.project_start_date = formatDate(formData.project_start_date as string, DAYJS_DATE_FORMAT);
    payload.project_end_date = formatDate(formData.project_end_date as string, DAYJS_DATE_FORMAT);
    payload.medical_package_id = formData.project_medical_packages.map(response => response.medical_package_id);
    

		return payload;
	}
}


export class addEmployeeToMedicalPackagePayload {
  medical_package_id: number;
  project_id: number;
  examination_date: string;
  employee_list: employeePayload[];

  static mapFromViewModel(data: SapEmployeeViewModel[]) {
    const payload = new addEmployeeToMedicalPackagePayload();
    payload.employee_list = data?.map(item => employeePayload.mapFromViewModel(item)) ?? [];
    return payload;
  }

}

export class employeePayload {
  employee_id: string;
  national_id: string;
  patient_uuid: string;

  static mapFromViewModel(data: SapEmployeeViewModel){
    const payload = new employeePayload();
    payload.employee_id = data.employee_id;
    payload.national_id = data.national_id ?? null;
    payload.patient_uuid = data?.patient_details?.id_ulid ?? null;
    return payload;
  }
}
