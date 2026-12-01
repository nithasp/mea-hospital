import { EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IBillingCode,
	IInsuranceCcCompanies,
	IInsuranceCcPlans,
	IInsuranceContract,
	IPaymentTypeExpire,
	IPaymentTypes
} from "@shared/models/interfaces/http/IPaymentTypes";
import { PaymentTypePayload } from "@shared/models/payload/payment-type.payload";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { PaymentTypeHttpService } from "@shared/services/local-services/http/payment-type-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class PaymentTypeWrapperService {
	constructor(
		private paymentTypeHttpService: PaymentTypeHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getCompanyContractCompaniesAutocomplete(
		pageConfig: ICommonFilters
	): Observable<Array<AutoCompleteOption<IInsuranceCcCompanies>>> {
		return this.autocompleteService.getAutocompleteOptions<IInsuranceCcCompanies>(
			this.paymentTypeHttpService.getCompanyContractCompanies(pageConfig),
			item => AutoCompleteOption.mapData<IInsuranceCcCompanies>(item, ["idUlid"], ["title"])
		);
	}

	getCompanyContractPlansAutocomplete(
		cCCompanyId: string,
		pageConfig: ICommonFilters
	): Observable<Array<AutoCompleteOption<IInsuranceCcPlans>>> {
		if (!cCCompanyId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<IInsuranceCcPlans>(
			this.paymentTypeHttpService.getCompanyContractPlan(cCCompanyId, pageConfig),
			item => AutoCompleteOption.mapData<IInsuranceCcPlans>(item, ["idUlid"], ["title"])
		);
	}

	getInsuranceCompaniesAutocomplete(
		pageConfig: ICommonFilters
	): Observable<Array<AutoCompleteOption<IInsuranceCcCompanies>>> {
		return this.autocompleteService.getAutocompleteOptions<IInsuranceCcCompanies>(
			this.paymentTypeHttpService.getInsuranceCompanies(pageConfig),
			item => AutoCompleteOption.mapData<IInsuranceCcCompanies>(item, ["idUlid"], ["title"])
		);
	}

	getInsuranceContractAutocomplete(
		insuranceCompanyId: string,
		pageConfig: ICommonFilters
	): Observable<Array<AutoCompleteOption<IInsuranceContract>>> {
		if (!insuranceCompanyId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<IInsuranceContract>(
			this.paymentTypeHttpService.getInsuranceContracts(insuranceCompanyId, pageConfig),
			item => AutoCompleteOption.mapData<IInsuranceContract>(item, ["idUlid"], ["title"])
		);
	}

	getInsurancePlanAutoComplete(
		insuranceContractId: string,
		pageConfig: ICommonFilters
	): Observable<Array<AutoCompleteOption<IInsuranceCcPlans>>> {
		if (!insuranceContractId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<IInsuranceCcPlans>(
			this.paymentTypeHttpService.getInsurancePlans(insuranceContractId, pageConfig),
			item => AutoCompleteOption.mapData<IInsuranceCcPlans>(item, ["idUlid"], ["title"])
		);
	}

	getPaymentTypes(organizationId: string) {
		return this.autocompleteService.getAutocompleteOptions<IPaymentTypes>(
			this.paymentTypeHttpService.getPaymentTypes(organizationId),
			item =>
				AutoCompleteOption.mapData<IPaymentTypes>(
					item,
					["paymentMethod", "idInt"],
					["paymentMethod", "label"],
					["paymentMethod", "thaiLabel"]
				)
		);
	}

	getBillingCode(organizationId: string, pageConfig: ICommonFilters) {
		return this.autocompleteService.getAutocompleteOptions<IBillingCode>(
			this.paymentTypeHttpService.getBillingCode(organizationId, pageConfig),
			item => AutoCompleteOption.mapData<IBillingCode>(item, ["idUlid"], ["title"])
		);
	}

	verifyPayment(payload: { paymentData: PaymentTypePayload[] }): Observable<IPaymentTypeExpire[]> {
		return this.paymentTypeHttpService.verifyPayment(payload).pipe(map(response => response));
	}
}
