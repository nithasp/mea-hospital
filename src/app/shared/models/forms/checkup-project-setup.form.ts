import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { checkupProjectSetupViewModel, checkupProjectSetupMedicalPackageViewModel } from "../view/checkup-project-setup.view";

interface IcheckupProjectSetupForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
  project_id: FormControl<string | null> | number | null;
  project_name: FormControl<string | null> | string | null;
  project_start_date: FormControl<string | null> | string | null;
  project_end_date: FormControl<string | null> | string | null;
  project_annual_checkup : FormControl<boolean  | null > | boolean | null;

}

export class checkupProjectSetupForm implements IcheckupProjectSetupForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
  project_id = new FormControl<string | null>(null);
  project_name = new FormControl<string | null>(null, [Validators.required]);
  project_start_date = new FormControl<string | null>(null, [Validators.required]);
  project_end_date = new FormControl<string | null>(null, [Validators.required]);
  project_annual_checkup = new FormControl<boolean | null>(null);
  project_medical_packages  = new FormArray<FormGroup<MedicalPackageItemForm>>([]);
}

export class checkupProjectSetupFormModel {
	id: number;
	is_active: number;
  project_id: string;
  project_name: string;
  project_start_date: string;
  project_end_date: string;
  project_medical_packages: medicalPackageFormModel[];

	static mapFromViewModel(viewData: checkupProjectSetupViewModel): checkupProjectSetupFormModel {
		const formData = new checkupProjectSetupFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
    formData.project_id = viewData.project_id;
    formData.project_name = viewData.project_name;
    formData.project_start_date = viewData.project_start_date;
    formData.project_end_date = viewData.project_end_date;
    formData.project_medical_packages = viewData.project_medical_packages.map(res => medicalPackageFormModel.mapFromViewModel(res));

		return formData;
	}
}


interface IMedicalPackageItemForm {
  medical_package_id : FormControl<number | null> | number | null;
  medical_package_name: FormControl<string | null> | string | null;
  medical_package_itemId: FormControl<string | null> | string | null;
  medical_package_employee_count : FormControl<number | null> | number | null;
  
}

export class MedicalPackageItemForm  implements IMedicalPackageItemForm{
  medical_package_id = new FormControl<number | null>(null, [Validators.required]);
  medical_package_name = new FormControl<string | null>(null);
  medical_package_itemId = new FormControl<string | null>(null);
  medical_package_employee_count = new FormControl<number | null>(null);

}


export class medicalPackageFormModel {
  medical_package_id: number;
  medical_package_name: string;
  medical_package_itemId: string;
  medical_package_employee_count: number;


  static mapFromViewModel(viewData: checkupProjectSetupMedicalPackageViewModel ){
    const formData = new medicalPackageFormModel();
    formData.medical_package_id = viewData.id;
    formData.medical_package_name = viewData.package_name;
    formData.medical_package_itemId = viewData.item_id;
    formData.medical_package_employee_count = viewData.employee_count;
    return formData;
  }
}




export class employeeFiltersForm {
  department = new FormControl<string[] | null>([]);
  position = new FormControl<string[] | null>(null);
  c_level = new FormControl<string[] | null>(null);
  sex = new FormControl<string[] | null>(null);
  min_age = new FormControl<number | null>(null);
  max_age = new FormControl<number | null>(null);
  examination_date = new FormControl<string | null>(null, [Validators.required]);
}
