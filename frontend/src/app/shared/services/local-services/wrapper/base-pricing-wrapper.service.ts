import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
import { Observable } from "rxjs";

@Injectable({
	providedIn: "root"
})
export class BasePricingWrapperService implements IBasePricingWrapperService {
	requiredMessage?: string;

	createPricing(pricingPayload: CorpCatalogPricingPayload): Observable<any> {
		throw new Error("Method not implemented.");
	}

	createItem(itemPayload: any, pricingPayload: FormGroup<CorpCatalogPricingForm>): Observable<number> {
		throw new Error("Method not implemented.");
	}



	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any> {
		throw new Error("Method not implemented.");
	}
}

export interface IBasePricingWrapperService {
	requiredMessage?: string;
	createItem(itemPayload: any, pricingPayload: FormGroup<CorpCatalogPricingForm>): Observable<number>;
	createPricing(pricingPayload: CorpCatalogPricingPayload): Observable<any>;
	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<any>;
}
