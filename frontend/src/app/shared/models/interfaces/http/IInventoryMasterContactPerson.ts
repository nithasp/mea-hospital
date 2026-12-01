import { InventoryMasterContactPersonContactInfo } from "@shared/models/view/inventory-master-contact-person.view";
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IAttachmentV2 } from "./IAttachmentV2";
import { IInventoryMasterSupplier } from "./IInventoryMasterSupplier";
import { IInventoryMasterVendor } from "./IInventoryMasterVendor";
import { IPersonDetail } from "./IPersonDetail";
import { IEnumV2 } from "../base/IEnumV2";

export interface IInventoryMasterContactPerson extends IConcurrencyRequestV2 {
  person_id: string;
	title: number;
	nick_name: string;
	line_id: string;
	email: string;
	designation: string;
	main_field: string;
	note: string;
  	is_pinned: number;
  	gender: IEnumV2 | null;
	profile_image: IAttachmentV2[]| null;
	start_date: string;
	end_date: string;
	contact_info: InventoryMasterContactPersonContactInfo |null;
	supplier_id: IInventoryMasterSupplier | null;
	vendor_id: IInventoryMasterVendor | null;
	person_name: string;

}