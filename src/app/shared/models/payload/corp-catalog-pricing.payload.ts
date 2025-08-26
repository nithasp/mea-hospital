import { FormGroup } from "@angular/forms";
import { CorpCatalogPricingForm } from "../forms/corp-catalog-pricing.form";

export class CorpCatalogPricingPayload {
	catalog_item_id: number;
	income_type_id: number;
	cost_price: number | null;
	base_price: number | null;
	opd_price: number;
	ipd_price: number;
	bill_number: string | null;
	bill_code: string | null;
	no_discount: number;
	vat_applicable: number;
	pricing_item_levels: Array<PharmacyDrugPricingItemLevel>;
	adp_type: string | null;
	adp_code: string | null;
	product_category_max: string | null;
	fwf_item_code: string | null;
	medical_expenses_sub_category: string | null;
	treatment_cost_group: string | null;
	ucef_code: string | null;
	ucef_name: string | null;
	state_item_code: string | null;
	simb_category: string | null;
  inventory_price_status: number;
  inventory_price: number | null;

	static mapFromFormModel(formData: FormGroup<CorpCatalogPricingForm>["value"]): CorpCatalogPricingPayload {
		const payload: CorpCatalogPricingPayload = new CorpCatalogPricingPayload();
		const planParameters: Array<PharmacyDrugPricingItemLevel> = [];
		formData.planParameter?.forEach(element => {
			const item = element.value;
			const planParameter: PharmacyDrugPricingItemLevel = {
				id: item.pricingItemId ?? undefined,
				plan_id: item.planId!,
				information_id: item.informationId!,
				opd_price: item.parameterOpdPrice ? Number(item.parameterOpdPrice) : null,
				opd_discount: item.parameterOpdDC ? Number(item.parameterOpdDC) : null,
				is_opd_cover: item.parameterOpdCover ? 1 : 0,
				opd_reimburse: item.parameterOpdReimbPrice ? Number(item.parameterOpdReimbPrice) : null,
				opd_reimburse_name: item.parameterOpdReimbName ?? null,
				ipd_price: item.parameterIpdPrice ? Number(item.parameterIpdPrice) : null,
				ipd_discount: item.parameterIpdDC ? Number(item.parameterIpdDC) : null,
				is_ipd_cover: item.parameterIpdCover ? 1 : 0,
				ipd_reimburse: item.parameterIpdReimbPrice ? Number(item.parameterIpdReimbPrice) : null,
				ipd_reimburse_name: item.parameterIpdReimbName ?? null
			};

			planParameters.push(planParameter);
		});

		payload.catalog_item_id = formData.catalogId!;
		payload.income_type_id = formData.incomeTypeId!;
		payload.cost_price = formData.costPrice ? Number(formData.costPrice) : null;
		payload.base_price = formData.basedPrice ? Number(formData.basedPrice) : null;
		payload.opd_price = Number(formData.opdPrice!);
		payload.ipd_price = Number(formData.ipdPrice!);
		payload.bill_number = formData.billNumber ?? null;
		payload.bill_code = formData.billCode ?? null;
		payload.no_discount = formData.haveDiscount ? 1 : 0;
		payload.vat_applicable = formData.haveVat ? 1 : 0;
		payload.pricing_item_levels = planParameters;
		payload.adp_type = formData.adpType ?? null;
		payload.adp_code = formData.adpCode ?? null;
		payload.product_category_max = formData.productCategory ?? null;
		payload.fwf_item_code = formData.fwfItemCode ?? null;
		payload.medical_expenses_sub_category = formData.medicalExpensesSubcategory ?? null;
		payload.treatment_cost_group = formData.treatmentCostGroup ?? null;
		payload.ucef_code = formData.ucefCode ?? null;
		payload.ucef_name = formData.ucefName ?? null;
		payload.state_item_code = formData.stateItemCode ?? null;
		payload.simb_category = formData.simbCategory ?? null;
    payload.inventory_price_status = Number(formData.inventory_price_status);
    payload.inventory_price = formData.inventory_price ??  null;

		return payload;
	}
}

interface PharmacyDrugPricingItemLevel {
	id: number | undefined;
	plan_id: number;
	information_id: number;
	opd_price: number | null;
	opd_discount: number | null;
	is_opd_cover: number;
	opd_reimburse: number | null;
	opd_reimburse_name: string | null;
	ipd_price: number | null;
	ipd_discount: number | null;
	is_ipd_cover: number;
	ipd_reimburse: number | null;
	ipd_reimburse_name: string | null;
}
