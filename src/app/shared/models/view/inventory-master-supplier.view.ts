import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterSupplier } from "../interfaces/http/IInventoryMasterSupplier";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { EnumV2ViewModel } from "./enum-v2.view";
import { InventoryMasterCompanyTypeViewModel } from "./inventory-master-company-type.view";
import { InventoryMasterBusinessCategoryViewModel } from "./inventory-master-business-category.view";
import { InventoryMasterCompanyRemarkViewModel } from "./inventory-master-company-remark";

export class InventoryMasterSupplierViewModel extends ConcurrencyRequestV2 {
	supplier_id: string;
	supplier_name: string;
	supplier_name_local: string;
	supplier_type: EnumV2ViewModel;
	company_registration_no: number;
	company_type: InventoryMasterCompanyTypeViewModel;
	business_category: InventoryMasterBusinessCategoryViewModel;
	tax_payer_number: string;
	email: string;
	website: string;
	telephone_number: string;
	mobile_phone_number: string;
	fax_number: string;
	location: EnumV2ViewModel;
	supplier_note: string;
	company_address_line1: string;
	company_address_line2: string;
	country_name: string;
	country_uuid: string;
	postal_code_name: string;
	postal_code_uuid: string;
	province_name: string;
	province_uuid: string;
	district_name: string;
	district_uuid: string;
	sub_district_name: string;
	sub_district_uuid: string;
	company_status: boolean;
	create_date: string;
	reference_code: string;
	company_remark: InventoryMasterCompanyRemarkViewModel;
	erp_supplier_code: string;
	main_field: string;
	customer_id: string;

	static mapFromHttpModel(httpData: IInventoryMasterSupplier): InventoryMasterSupplierViewModel {
		const viewData = new InventoryMasterSupplierViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.supplier_id = httpData.supplier_id;
		viewData.supplier_name = httpData.supplier_name;
		viewData.supplier_name_local = httpData.supplier_name_local;
		viewData.supplier_type = EnumV2ViewModel.mapFromHttpModel(httpData.supplier_type ?? {});
		viewData.company_registration_no = httpData.company_registration_no;
		viewData.company_type = InventoryMasterCompanyTypeViewModel.mapFromHttpModel(httpData.company_type ?? {});
		viewData.business_category = InventoryMasterBusinessCategoryViewModel.mapFromHttpModel(
			httpData.business_category ?? {}
		);
    viewData.tax_payer_number = httpData.tax_payer_number;
		viewData.email = httpData.email;
		viewData.website = httpData.website;
		viewData.telephone_number = httpData.telephone_number;
		viewData.mobile_phone_number = httpData.mobile_phone_number;
		viewData.fax_number = httpData.fax_number;
		viewData.location = EnumV2ViewModel.mapFromHttpModel(httpData.location ?? {});
		viewData.supplier_note = httpData.supplier_note;
		viewData.company_address_line1 = httpData.company_address_line1;
		viewData.company_address_line2 = httpData.company_address_line2;
		viewData.country_name = httpData.country_name;
		viewData.country_uuid = httpData.country_uuid;
		viewData.postal_code_name = httpData.postal_code_name;
		viewData.postal_code_uuid = httpData.postal_code_uuid;
		viewData.province_name = httpData.province_name;
		viewData.province_uuid = httpData.province_uuid;
		viewData.district_name = httpData.district_name;
		viewData.district_uuid = httpData.district_uuid;
		viewData.sub_district_name = httpData.sub_district_name;
		viewData.sub_district_uuid = httpData.sub_district_uuid;
		viewData.company_status = !!httpData.company_status;
		viewData.create_date = httpData.create_date;
		viewData.reference_code = httpData.reference_code;
		viewData.company_remark = InventoryMasterCompanyRemarkViewModel.mapFromHttpModel(httpData.company_remark ?? {});
		viewData.erp_supplier_code = httpData.erp_supplier_code;
		viewData.main_field = httpData.main_field;
		viewData.customer_id = httpData.customer_id;

		return viewData;
	}
}
