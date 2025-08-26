import { formatDate } from "@shared/functions";
import { CorpMedicalPackageItemFormModel } from "../forms/corp-medical-package-item.form";

export class CorpMedicalPackageItemPayload {
	id?: number;
	is_active: number;
  item_id:string;
  package_name:string;
  description_en:string;
  package_name_th:string
  description_th:string;
  is_custom: boolean  
  active_date:string;
  order_notification_status:number;
  order_notification_message:string;
  check_history_status:number;
  check_history_day:number;
  check_history_unit:number;
 // search_keyword: string;
  medical_package_items?: [] | undefined;

	static mapFromFormModel(formData: CorpMedicalPackageItemFormModel): CorpMedicalPackageItemPayload {
		const payload = new CorpMedicalPackageItemPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
    payload.item_id = formData?.item_id;
    payload.package_name = formData?.package_name;
    payload.package_name_th = formData?.package_name_th;
    payload.description_en = formData?.description_en;
    payload.description_th = formData?.description_th;
    payload.is_custom = (formData?.is_custom === 1) ? true : false;
    payload.active_date = payload?.active_date ? formatDate(payload?.active_date as string, "DD-MM-YYYY"): '';
    payload.order_notification_status = Number(formData?.order_notification_status);
    payload.order_notification_message = formData?.order_notification_message;
    payload.check_history_status = Number(formData.check_history_status);
    payload.check_history_unit =  Number(formData.check_history_unit);
 //   payload.search_keyword = formData.search_keyword;
		return payload;
	}
}
