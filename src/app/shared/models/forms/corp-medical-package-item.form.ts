import { FormControl, FormGroup, Validators } from "@angular/forms";

import { CorpMedicalPackageItemViewModel } from "../view/corp-medical-package-item.view";
import { formatDate, parseDate } from "@shared/functions";

interface ICorpMedicalPackageItemForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
  item_id: FormControl<string | null>| string | null;
  package_name: FormControl<string | null>| string | null;
  description_en: FormControl<string | null>| string | null;
  package_name_th: FormControl<string | null>| string | null;
  description_th: FormControl<string | null>| string | null;
  is_custom: FormControl<number | null> | number | null;
  active_date: FormControl<string | null>| string | null;
  order_notification_status: FormControl<number | null>| string | null;
  order_notification_message: FormControl<string | null>| string | null;
  check_history_status: FormControl<number | null>| string | null;
  check_history_day: FormControl<number | null>| string | null;
  check_history_unit: FormControl<number | null>| string | null;
  search_keyword: FormControl<string | null>| string| null;  
}

export class CorpMedicalPackageItemForm implements ICorpMedicalPackageItemForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
  item_id= new FormControl<string | null>(null,{
      validators: [Validators.required],
      nonNullable: true
    }
  );
  package_name= new FormControl<string | null>(null,{
    validators: [Validators.required],
    nonNullable: true
  });
  description_en= new FormControl<string | null>(null,{
    validators: [Validators.required],
    nonNullable: true
  });
  package_name_th= new FormControl<string | null>(null);
  description_th= new FormControl<string | null>(null);
  is_custom = new FormControl<number | null>(1);
  active_date= new FormControl<string | null>(null);
  order_notification_status= new FormControl<number | null>(null);
  order_notification_message= new FormControl<string | null>(null);
  check_history_status= new FormControl<number | null>(null);
  check_history_day= new FormControl<number | null>(null);
  check_history_unit= new FormControl<number | null>(null);
  search_keyword= new FormControl<string | null>("");
  
}

export class CorpMedicalPackageItemFormModel {
	id: number;
	is_active: number;
  item_id:string;
  package_name:string;
  description_en:string;
  package_name_th:string
  description_th:string;
  is_custom: number  
  active_date:string;
  order_notification_status:number;
  order_notification_message:string;
  check_history_status:number;
  check_history_day:number;
  check_history_unit:number;
 // search_keyword:string;
	static mapFromViewModel(viewData: CorpMedicalPackageItemViewModel): CorpMedicalPackageItemFormModel {
		const formData = new CorpMedicalPackageItemFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
    formData.item_id = viewData.item_id;
    formData.package_name = viewData.package_name;
    formData.description_en = viewData.description_en;
    formData.package_name_th = viewData.package_name_th;
    formData.description_th = viewData.description_th;
    formData.is_custom = viewData.is_custom === true ? 1 : 2;
    formData.is_active = viewData.is_active;
    formData.active_date = (viewData.active_date) ? formatDate(parseDate(viewData.active_date,"DD-MM-YYYY"), "YYYY-MM-DD") : "";
    formData.order_notification_status = viewData.order_notification_status;
    formData.order_notification_message = viewData.order_notification_message;
    formData.check_history_status = viewData.check_history_status;
    formData.check_history_day = viewData.check_history_day;
    formData.check_history_unit = viewData.check_history_unit?.id;
   // formData.search_keyword = viewData.search_keyword;
		return formData;
	}
}
