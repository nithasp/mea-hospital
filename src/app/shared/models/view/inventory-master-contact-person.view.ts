import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IAttachmentV2 } from "../interfaces/http/IAttachmentV2";
import { IInventoryMasterContactPerson } from "../interfaces/http/IInventoryMasterContactPerson";
import { IInventoryMasterSupplier } from "../interfaces/http/IInventoryMasterSupplier";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IInventoryMasterVendor } from "../interfaces/http/IInventoryMasterVendor";
import { EnumV2ViewModel } from "./enum-v2.view";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class InventoryMasterContactPersonContactInfo extends ConcurrencyRequestV2 {
  phone_extension: string;
  phone_number: string;
  phone_type: string| number|null;
  primary_contact_info: number;

  static mapFromHttpModel(httpData: InventoryMasterContactPersonContactInfo): InventoryMasterContactPersonContactInfo {
		const viewData = new InventoryMasterContactPersonContactInfo();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
    viewData.phone_extension = httpData.phone_extension;
    viewData.phone_number = httpData.phone_number;
    viewData.phone_type = httpData.phone_type;
    viewData.primary_contact_info = httpData.primary_contact_info;

		return viewData;
	}
}



export class InventoryMasterContactPersonViewModel extends ConcurrencyRequestV2 {
  person_id: string;
	title: number;
	nick_name: string;
	line_id: string;
	email: string;
	designation: string;
	main_field: string;
	note: string;
  is_pinned: number;
  gender: number | null;
	profile_image: IAttachmentV2[]|null;
	start_date: string;
	end_date: string;
	contact_info: InventoryMasterContactPersonContactInfo | null;
  telephone: string;
  mobile_phone: string
	supplier_id: number |null;
	vendor_id: number |null;
	person_name: string;

	
  static mapFromHttpModel(httpData: IInventoryMasterContactPerson): InventoryMasterContactPersonViewModel {
		const viewData = new InventoryMasterContactPersonViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.person_id=httpData.person_id;
    viewData.title=httpData.title;
    viewData.nick_name=httpData.nick_name;
    viewData.line_id=httpData.line_id;
    viewData.email=httpData.email;
    viewData.designation=httpData.designation;
    viewData.main_field=httpData.main_field;
    viewData.note=httpData.note;
    viewData.is_pinned=httpData.is_pinned;
    if (httpData?.gender) {
      viewData.gender = EnumV2ViewModel.mapFromHttpModel(httpData.gender ?? null)?.id ?? null;
    }
    viewData.profile_image=httpData.profile_image ?? null;
    viewData.start_date=httpData.start_date;
    viewData.end_date=httpData.end_date;
    viewData.contact_info = httpData?.contact_info ?? null;
    //viewData.telephone=httpData.contact_info?.telephone ?? "";
    //viewData.mobile_phone=httpData.contact_info?.mobile_phone ?? "";
    viewData.supplier_id = httpData.supplier_id?.id ?? null;
    viewData.vendor_id = httpData.vendor_id?.id ?? null;
    viewData.person_name=httpData.person_name;
		return viewData;
	}
}