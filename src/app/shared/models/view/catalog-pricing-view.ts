import { formatLocalDateTime } from "@shared/functions";
import { IPricing, IPricingLevels } from "../interfaces/http/ICorpPharmacyItem";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";


export class CatalogPricingItemViewModel{
  item_id?: number;
  pharmacy_drug_id?: number;
  cost_price?: number;
  base_price?: number;
  opd_price?: number;
  ipd_price?: number;
  income_type_id?: number;
  income_type?: string;
  bill_number?: string;
  bill_code?: string;
  have_discount?: boolean;
  have_vat?: boolean;
  opd_standard_selling_price_checked?: boolean;
  opd_discount_percent?: number;
  opd_cover_checked?: boolean;
  opd_reimbursement?: number;
  ipd_standard_selling_price_checked?: boolean;
  ipd_discount_percent?: number;
  ipd_cover_checked?: boolean;
  ipd_reimbursement?: number;
  adp_type?: string;
  adp_code?: string;
  product_category_max?: string;
  fwf_item_code?: string;
  medical_expenses_sub_category?: string;
  treatment_cost_group?: string;
  ucef_code?: string;
  ucef_name?: string;
  state_item_code?: string;
  simb_category?: string;
  plan_parameter?: CatalogPricingPlanParameterViewModel[];
  updated_at?: string;
  updated_by_name?: string;
  inventory_price_status?: boolean;
  inventory_price?: number;

  static mapFromModel(viewData: IPricing): CatalogPricingItemViewModel {
    const data = new CatalogPricingItemViewModel();
    data.item_id = viewData.id;
    // TODO: Different in each menu, need to refactor to use same property name.
    data.pharmacy_drug_id = viewData.pharmacy_drug_id!;
    
    data.cost_price = viewData.cost_price;
    data.base_price = viewData.base_price;
    data.opd_price = viewData.opd_price;
    data.ipd_price = viewData.ipd_price;
    data.income_type_id = viewData?.income_type?.id;
    data.income_type = viewData?.income_type?.english_name;
    data.bill_number = viewData.bill_number;
    data.bill_code = viewData.bill_code;
    data.have_discount = viewData.no_discount ? true : false;
    data.have_vat = viewData.vat_applicable ? true : false;
    data.plan_parameter = viewData?.pricing_item_levels?.map((res) => CatalogPricingPlanParameterViewModel.mapFromModel(res));
    data.adp_type = viewData.adp_type;
    data.adp_code = viewData.adp_code;
    data.product_category_max = viewData.product_category_max;
    data.fwf_item_code = viewData.fwf_item_code;
    data.medical_expenses_sub_category = viewData.medical_expenses_sub_category;
    data.treatment_cost_group = viewData.treatment_cost_group;
    data.ucef_code = viewData.ucef_code;
    data.ucef_name = viewData.ucef_name;
    data.state_item_code = viewData.state_item_code;
    data.simb_category = viewData.simb_category;
    data.updated_at = viewData?.updated_at ;
    data.updated_by_name = viewData.updated_by_name ?? '-';
    data.inventory_price_status = !!viewData.inventory_price_status;
    data.inventory_price = viewData.inventory_price;

    return data;
  }
}


export class CatalogPricingPlanParameterViewModel {
  id: number;
  planId: number;
  opd_price: number;
  opd_discount: number;
  is_opd_cover: boolean;
  opd_reimburse: number;
  opd_reimburse_name: string;
  ipd_price: number;
  ipd_discount: number;
  is_ipd_cover: boolean;
  ipd_reimburse: number;
  ipd_reimburse_name: string;
  plan_name: string;
  company_name: string;
  updated_at?: string;

  static mapFromModel(viewData: IPricingLevels) : CatalogPricingPlanParameterViewModel {
    const data = new CatalogPricingPlanParameterViewModel();
    data.id = viewData?.id;
    data.planId = viewData?.plan?.id;
    data.opd_price = viewData.opd_price;
    data.opd_discount = viewData.opd_discount;
    data.is_opd_cover = viewData.is_opd_cover;
    data.opd_reimburse = viewData.opd_reimburse;
    data.opd_reimburse_name = viewData.opd_reimburse_name;
    data.ipd_price = viewData.ipd_price;
    data.ipd_discount = viewData.ipd_discount;
    data.is_ipd_cover = viewData.is_ipd_cover;
    data.ipd_reimburse = viewData.ipd_reimburse;
    data.ipd_reimburse_name = viewData.ipd_reimburse_name;
    data.plan_name = viewData?.plan?.plan_name;
    data.company_name = viewData?.plan?.information?.company_name;
    data.updated_at = viewData?.updated_at ? formatLocalDateTime(viewData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";

    return data;
  }
}