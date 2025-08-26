import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterVendor } from "../interfaces/http/IInventoryMasterVendor";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { EnumV2ViewModel } from "./enum-v2.view";
import { InventoryMasterCompanyTypeViewModel } from "./inventory-master-company-type.view";
import { InventoryMasterBusinessCategoryViewModel } from "./inventory-master-business-category.view";
import { InventoryMasterCompanyRemarkViewModel } from "./inventory-master-company-remark";

export class InventoryMasterSupplierManagementVendorViewModel extends ConcurrencyRequestV2 {

  account_number: string;
  alert_message: string;
  alert_setting: boolean;
  bank_name: string;
  business_category: InventoryMasterBusinessCategoryViewModel;
  company_registration_number: string;
  company_status: boolean;
  company_type: InventoryMasterCompanyTypeViewModel; 
  country_uuid: string;
  customer_id: string;
  default_days: number;
  discount_rate_per_bill: number;
  discount_rate_per_bill_status: boolean;
  district_uuid: string;
  erp_supplier_code: string;
  fax_number: string;
  location: EnumV2ViewModel;
  main_field: string;
  minimum_amount: number;
  minimum_amount_status: boolean;
  mobile_phone: string;
  payment_method: string;
  postal_code_uuid: string;
  primary_contact_info: string;
  province_uuid: string;
  reference_code: string;
  sub_district_uuid: string;
  supplier_note: string;
  tax_payer_number: string;  
  term_of_payment: string;
  vat_type: string;
  vendor_name_local: string;
  vendor_principle: string;
  website: string;
  vendor_id: string;
	vendor_name: string;
	contact_info: string;
	create_date: string;
	company_remark: InventoryMasterCompanyRemarkViewModel;
  email: string; 
  telephone_number: string; 
  company_address_line1:string;
  company_address_line2: string;
  province_name: string;
  district_name: string; 
  sub_district_name:string;
  country_name: string;
  postal_code_name: string;

	static mapFromHttpModel(httpData: IInventoryMasterVendor): InventoryMasterSupplierManagementVendorViewModel {
		const viewData = new InventoryMasterSupplierManagementVendorViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

    viewData.account_number = httpData.account_number;
    viewData.alert_message = httpData.alert_message;
    viewData.alert_setting = httpData.alert_setting;
    viewData.bank_name = httpData.bank_name;
    viewData.business_category = InventoryMasterBusinessCategoryViewModel.mapFromHttpModel(
			httpData.business_category ?? {}
		);
    viewData.company_registration_number = httpData.company_registration_number;
    viewData.company_status = httpData.company_status;
    viewData.company_type = InventoryMasterCompanyTypeViewModel.mapFromHttpModel(httpData.company_type ?? {});
    viewData.country_uuid = httpData.country_uuid;
    viewData.customer_id = httpData.customer_id;
    viewData.default_days = httpData.default_days;
    viewData.discount_rate_per_bill = httpData.discount_rate_per_bill;
    viewData.discount_rate_per_bill_status = httpData.discount_rate_per_bill_status;
    viewData.district_uuid = httpData.district_uuid;
    viewData.erp_supplier_code = httpData.erp_supplier_code;
    viewData.fax_number = httpData.fax_number;
    viewData.location = EnumV2ViewModel.mapFromHttpModel(httpData.location ?? {});
    viewData.main_field = httpData.main_field
    viewData.minimum_amount = httpData.minimum_amount;
    viewData.minimum_amount_status = httpData.minimum_amount_status;
    viewData.mobile_phone = httpData.mobile_phone;
    viewData.payment_method = httpData.payment_method;
    viewData.postal_code_uuid = httpData.postal_code_uuid;
    viewData.primary_contact_info = httpData.primary_contact_info;
    viewData.province_uuid = httpData.province_uuid;
    viewData.reference_code = httpData.reference_code;
    viewData.sub_district_uuid = httpData.sub_district_uuid;
    viewData.supplier_note = httpData.supplier_note; 
    viewData.tax_payer_number = httpData.tax_payer_number;  
    viewData.term_of_payment = httpData.term_of_payment;
    viewData.vat_type = httpData.vat_type;
    viewData.vendor_name_local = httpData.vendor_name_local;    
    viewData.vendor_principle = httpData.vendor_principle;
    viewData.website = httpData.website;
    viewData.vendor_id = httpData.vendor_id;
		viewData.vendor_name = httpData.vendor_name;
    viewData.contact_info = httpData.contact_info;
    viewData.create_date = httpData.create_date;
    viewData.company_remark = InventoryMasterCompanyRemarkViewModel.mapFromHttpModel(httpData.company_remark ?? {});
    viewData.email = httpData.email;
    viewData.telephone_number = httpData.telephone_number;
    viewData.company_address_line1 = httpData.company_address_line1;
    viewData.company_address_line2 = httpData.company_address_line2;
    viewData.province_name = httpData.province_name;
    viewData.district_name = httpData.district_name;    
    viewData.sub_district_name = httpData.sub_district_name;
    viewData.country_name = httpData.country_name;
    viewData.postal_code_name = httpData.postal_code_name;
    
		return viewData;
	}
}
