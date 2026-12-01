import { FormControl, FormGroup, Validators } from "@angular/forms";
import { CorpManagementPayerPlanViewModel } from "../view/corp-management-payer-plan.view";

export interface ICorpCatalogPricing {
	// Stadard price
	catalogId: FormControl<number | null> | number | null;
	itemId: FormControl<number | null> | number | null;
	costPrice: FormControl<number | null> | number | null;
	basedPrice: FormControl<number | null> | number | null;
	opdPrice: FormControl<number | null> | number | null;
	ipdPrice: FormControl<number | null> | number | null;
	incomeTypeId: FormControl<number | null> | number | null;
	incomeType: FormControl<string | null> | string | null;
	billNumber: FormControl<string | null> | string | null;
	billCode: FormControl<string | null> | string | null;
	haveDiscount: FormControl<boolean | null> | boolean | null;
	haveVat: FormControl<boolean | null> | boolean | null;
	// plan parameter
	opdStandardSellingPriceChecked: FormControl<boolean | null> | boolean | null;
	opdDiscountPercent: FormControl<number | null> | number | null;
	opdCoverChecked: FormControl<boolean | null> | boolean | null;
	opdReimbursement: FormControl<number | null> | number | null;
	ipdStandardSellingPriceChecked: FormControl<boolean | null> | boolean | null;
	ipdDiscountPercent: FormControl<number | null> | number | null;
	ipdCoverChecked: FormControl<boolean | null> | boolean | null;
	ipdReimbursement: FormControl<number | null> | number | null;
	planParameter: FormControl<Map<number, FormGroup<PayerCorpPricingItemsForm>> | null>;
	// reference item
	adpType: FormControl<string | null>;
	adpCode: FormControl<string | null>;
	productCategory: FormControl<string | null>;
	fwfItemCode: FormControl<string | null>;
	medicalExpensesSubcategory: FormControl<string | null>;
	treatmentCostGroup: FormControl<string | null>;
	ucefCode: FormControl<string | null>;
	ucefName: FormControl<string | null>;
	stateItemCode: FormControl<string | null>;
	simbCategory: FormControl<string | null>;
	updatedByName: FormControl<string | null>;
	updatedAt: FormControl<string | null>;
	discountToggleState?: FormControl<boolean | null>;
	inventory_price_status: FormControl<boolean | null> | boolean | null;
  inventory_price: FormControl<number | null> | number | null;
}

export class CorpCatalogPricingForm implements ICorpCatalogPricing {
	catalogId = new FormControl<number | null>(null);
	itemId = new FormControl<number | null>(null);
	costPrice = new FormControl<number | null>(null);
	basedPrice = new FormControl<number | null>(null);
	opdPrice = new FormControl<number | null>(null, Validators.required);
	ipdPrice = new FormControl<number | null>(null, Validators.required);
	incomeTypeId = new FormControl<number | null>(null, Validators.required);
	incomeType = new FormControl<string | null>(null);
	billNumber = new FormControl<string | null>(null);
	billCode = new FormControl<string | null>(null);
	haveDiscount = new FormControl<boolean | null>(null);
	haveVat = new FormControl<boolean | null>(null);
	opdStandardSellingPriceChecked = new FormControl<boolean | null>(null);
	opdDiscountPercent = new FormControl<number | null>(null);
	opdCoverChecked = new FormControl<boolean | null>(null);
	opdReimbursement = new FormControl<number | null>(null);
	ipdStandardSellingPriceChecked = new FormControl<boolean | null>(null);
	ipdDiscountPercent = new FormControl<number | null>(null);
	ipdCoverChecked = new FormControl<boolean | null>(null);
	ipdReimbursement = new FormControl<number | null>(null);
	planParameter: FormControl<Map<number, FormGroup<PayerCorpPricingItemsForm>> | null> = new FormControl(null);
	adpType: FormControl<string | null> = new FormControl<string | null>(null);
	adpCode: FormControl<string | null> = new FormControl<string | null>(null);
	productCategory: FormControl<string | null> = new FormControl<string | null>(null);
	fwfItemCode: FormControl<string | null> = new FormControl<string | null>(null);
	medicalExpensesSubcategory: FormControl<string | null> = new FormControl<string | null>(null);
	treatmentCostGroup: FormControl<string | null> = new FormControl<string | null>(null);
	ucefCode: FormControl<string | null> = new FormControl<string | null>(null);
	ucefName: FormControl<string | null> = new FormControl<string | null>(null);
	stateItemCode: FormControl<string | null> = new FormControl<string | null>(null);
	simbCategory: FormControl<string | null> = new FormControl<string | null>(null);
	updatedByName: FormControl<string | null> = new FormControl<string | null>(null);
	updatedAt: FormControl<string | null> = new FormControl<string | null>(null);
	discountToggleState?: FormControl<boolean | null> = new FormControl<boolean | null>(null);
  inventory_price_status = new FormControl<boolean | null>(null);
	inventory_price = new FormControl<number | null>(null);

	static mapFromViewModel(viewData: CorpManagementPayerPlanViewModel) {
		const formData: CorpCatalogPricingForm = new CorpCatalogPricingForm();

		return formData;
	}
}

interface IPayerCorpPricingItemsForm {
	informationId: FormControl<number | null> | number | null;
	pricingItemId: FormControl<number | null> | number | null;
	planId: FormControl<number | null> | number | null;
	corpCompanyId: FormControl<string | null> | string | null;
	corpCompanyName: FormControl<string | null> | string | null;
	corpPlanName: FormControl<string | null> | string | null;
	corpPlanCode: FormControl<string | null> | string | null;
	parameterOpdPrice: FormControl<number | null> | number | null;
	parameterIpdPrice: FormControl<number | null> | number | null;
	parameterOpdDC: FormControl<number | null> | number | null;
	parameterIpdDC: FormControl<number | null> | number | null;
	parameterOpdReimbPrice: FormControl<number | null> | number | null;
	parameterIpdReimbPrice: FormControl<number | null> | number | null;
	parameterOpdReimbName: FormControl<string | null> | string | null;
	parameterIpdReimbName: FormControl<string | null> | string | null;
	parameterOpdCover: FormControl<boolean | null> | boolean | null;
	parameterIpdCover: FormControl<boolean | null> | boolean | null;
}

export class PayerCorpPricingItemsForm implements IPayerCorpPricingItemsForm {
	informationId = new FormControl<number | null>(null);
	pricingItemId = new FormControl<number | null>(null);
	planId = new FormControl<number | null>(null);
	corpCompanyId = new FormControl<string | null>(null);
	corpCompanyName = new FormControl<string | null>(null);
	corpPlanName = new FormControl<string | null>(null);
	corpPlanCode = new FormControl<string | null>(null);
	parameterOpdPrice = new FormControl<number | null>(null);
	parameterIpdPrice = new FormControl<number | null>(null);
	parameterOpdDC = new FormControl<number | null>(null);
	parameterIpdDC = new FormControl<number | null>(null);
	parameterOpdReimbPrice = new FormControl<number | null>(null);
	parameterIpdReimbPrice = new FormControl<number | null>(null);
	parameterOpdReimbName = new FormControl<string | null>(null);
	parameterIpdReimbName = new FormControl<string | null>(null);
	parameterIpdCover = new FormControl<boolean | null>(null);
	parameterOpdCover = new FormControl<boolean | null>(null);

	static mapFromViewModel(viewData: CorpManagementPayerPlanViewModel) {
		const formData: PayerCorpPricingItemsForm = new PayerCorpPricingItemsForm();

		formData.informationId.setValue(viewData.information?.id ?? null);
		formData.pricingItemId.setValue(null);
		formData.planId.setValue(viewData.id);
		formData.corpCompanyId.setValue(viewData.information?.company_id ?? null);
		formData.corpCompanyName.setValue(viewData.information?.company_name ?? null);
		formData.corpPlanName.setValue(viewData.plan_name);
		formData.corpPlanCode.setValue(viewData.plan_code);
		formData.parameterOpdPrice.setValue(null);
		formData.parameterIpdPrice.setValue(null);
		formData.parameterOpdDC.setValue(null);
		formData.parameterIpdDC.setValue(null);
		formData.parameterOpdReimbPrice.setValue(null);
		formData.parameterIpdReimbPrice.setValue(null);
		formData.parameterOpdReimbName.setValue(null);
		formData.parameterIpdReimbName.setValue(null);
		formData.parameterIpdCover.setValue(null);
		formData.parameterOpdCover.setValue(null);

		formData.parameterIpdReimbPrice.disable();
		formData.parameterIpdCover.disable();
		formData.parameterIpdReimbName.disable();

		formData.parameterOpdReimbPrice.disable();
		formData.parameterOpdCover.disable();
		formData.parameterOpdReimbName.disable();

		return formData;
	}
}
