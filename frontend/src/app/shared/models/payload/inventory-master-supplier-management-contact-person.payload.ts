import { deepClone, formatDate } from "@shared/functions";
import { InventoryMasterSupplierManagementContactPersonFormModel } from "../forms/inventory-master-supplier-management-contact-person.form";
import { IAttachment } from "../interfaces/http/IAttachment";


export class InventoryMasterSupplierManagementContactPersonPayload {
    id?: number | null;
	person_id: string | null;
	title: number | null;
	nick_name: string | null;
	line_id: string | null;
	email: string | null;
	designation: string | null;
	main_field: string | null;
	note: string | null;
	is_active: number | null;
	gender: number | null;
	profile_image: any | null;
	start_date: string | null;
	end_date: string | null;
	contact_info: any[];
	supplier_id: number | null;
	vendor_id: number | null;
	person_name: string | null;

	static mapFromFormModel(
		formData: InventoryMasterSupplierManagementContactPersonFormModel
	): InventoryMasterSupplierManagementContactPersonPayload {
		const payload = new InventoryMasterSupplierManagementContactPersonPayload();
		let contact_infos:any;

		formData.id ? payload.id = formData.id : null;
        formData.supplier_id ? payload.supplier_id = formData.supplier_id : null;
        formData.vendor_id ? payload.vendor_id = formData.vendor_id : null;
        
		if (Array.isArray(formData.profile_image))  {
            payload.profile_image = formData?.profile_image[0].id ?? 0; //formData?.profile_image[0].id ??
        }
		else{
			payload.profile_image = formData.profile_image?.id ?? 0 ;
		}
        
		payload.person_id = formData.person_id;
		payload.title = formData.title;
		payload.nick_name = formData.nick_name;
		payload.line_id = formData.line_id;
		payload.email = formData.email;
		payload.designation = formData.designation;
		payload.main_field = formData.main_field;
		payload.note = formData.note;
		payload.is_active = formData.is_active ? 1 : 0;
		payload.gender = formData.gender ?? 0;
		payload.start_date = formData.start_date ? formatDate(formData.start_date as string, "DD-MM-YYYY") : null;
		payload.end_date =  formData.end_date ? formatDate(formData.end_date as string, "DD-MM-YYYY") : null;
        if(formData.contact_info){
			contact_infos = deepClone(formData.contact_info);
			payload.contact_info = contact_infos;
			payload.contact_info.forEach((ele:any) => {
				console.log(ele,'pl');
				if(ele?.phoneWithCountryCode) {
					ele.phone_number = ele.phoneWithCountryCode;
					delete ele.phoneWithCountryCode;
				}
				if(ele?.phoneType) {
					ele.phone_type = typeof ele.phoneType === 'object'  ? ele.phoneType?.id : ele.phoneType;
					delete ele.phoneType;
				}
				if(ele?.phoneNumberExtension) {
					ele.phone_extension = ele.phoneNumberExtension;
					delete ele.phoneNumberExtension;
				}
				if(ele?.isPriorityContact) {
					ele.primary_contact_info = ele.isPriorityContact ? 1 : 0;
					delete ele.isPriorityContact;
				}

				delete ele.idInt;
				delete ele.contactType;
				delete ele.countryCode;
				delete ele.phoneNumber;
				delete ele.phoneNumberExtension;
				delete ele.phoneTypeLabel;
            });
        }
		payload.person_name = formData.person_name;


		return payload;
	}
}