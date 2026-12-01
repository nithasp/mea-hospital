import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IEnumV2 } from "../interfaces/base/IEnumV2";
import { ICorpMedicalPackageItem, MedicalPackageItem } from "../interfaces/http/ICorpMedicalPackageItem";
import { formatLocalDateTime } from "@shared/functions/date.functions";

export class CorpMedicalPackageItemViewModel extends ConcurrencyRequestV2 {
	item_id: string;
	package_name: string;
	description_en: string;
	package_name_th: string;
	description_th: string;
	is_custom: boolean;
	active_date: string;
	order_notification_status: number;
	order_notification_message: string;
	check_history_status: number;
	check_history_day: number;
	check_history_unit: IEnumV2;
	search_keyword: string[];
  no_of_item?:number
  total_package_items?:number;
  medical_package_items? :MedicalPackageItem

	static mapFromHttpModel(httpData: ICorpMedicalPackageItem): CorpMedicalPackageItemViewModel {
		const viewData = new CorpMedicalPackageItemViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
    
		viewData.item_id = httpData.item_id;
		viewData.package_name = httpData.package_name;
		viewData.description_en = httpData.description_en;
		viewData.package_name_th = httpData.package_name_th;
		viewData.description_th = httpData.description_th;
		viewData.is_custom = httpData.is_custom_price;
		viewData.is_active = httpData.is_active;
		viewData.active_date = httpData.active_date;
		viewData.order_notification_status = httpData.order_notification_status;
		viewData.order_notification_message = httpData.order_notification_message;
		viewData.check_history_status = httpData.check_history_status;
		viewData.check_history_day = httpData.check_history_day;
		viewData.check_history_unit = httpData.check_history_unit;
		viewData.search_keyword = httpData.search_keyword;
    viewData.no_of_item = httpData?.no_of_item;
    viewData.total_package_items = httpData.total_package_items; 
	  viewData.medical_package_items=httpData?.medical_package_items 
		return viewData;
	}
}
