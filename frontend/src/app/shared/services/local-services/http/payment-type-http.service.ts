import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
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
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class PaymentTypeHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getCompanyContractCompanies(pageConfig: ICommonFilters): Observable<IPageableData<IInsuranceCcCompanies>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IInsuranceCcCompanies>>>(`company-contract/companies`, setFilter(pageConfig))
			.pipe(map(response => response?.data));
	}

	getCompanyContractPlan(
		cCCompanyId: string,
		pageConfig: ICommonFilters
	): Observable<IPageableData<IInsuranceCcPlans>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IInsuranceCcPlans>>>(
				`company-contract/companies/${cCCompanyId}/plans`,
				setFilter(pageConfig)
			)
			.pipe(map(response => response?.data));
	}

	getInsuranceCompanies(pageConfig: ICommonFilters): Observable<IPageableData<IInsuranceCcCompanies>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IInsuranceCcCompanies>>>(`insurance/companies`, setFilter(pageConfig))
			.pipe(map(response => response?.data));
	}

	getInsuranceContracts(
		insuranceCompanyId: string,
		pageConfig: ICommonFilters
	): Observable<IPageableData<IInsuranceContract>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IInsuranceContract>>>(
				`insurance/companies/${insuranceCompanyId}/contracts`,
				setFilter(pageConfig)
			)
			.pipe(map(response => response?.data));
	}

	getInsurancePlans(
		insuranceContractId: string,
		pageConfig: ICommonFilters
	): Observable<IPageableData<IInsuranceCcPlans>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IInsuranceCcPlans>>>(
				`insurance/contracts/${insuranceContractId}/plans`,
				setFilter(pageConfig)
			)
			.pipe(map(response => response?.data));
	}

	getPaymentTypes(organizationId: string): Observable<IPageableData<IPaymentTypes>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IPaymentTypes>>>(`corp-company/${organizationId}/org-payment-methods`)
			.pipe(map(response => response?.data));
	}

	getBillingCode(organizationId: string, pageConfig: ICommonFilters): Observable<IPageableData<IBillingCode>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IBillingCode>>>(
				`corp-company/${organizationId}/patient-billing-codes`,
				setFilter(pageConfig)
			)
			.pipe(map(response => response?.data));
	}

	verifyPayment(payload: { paymentData: PaymentTypePayload[] }): Observable<IPaymentTypeExpire[]> {
		return this.baseHttpService
			.post<IBase<IPaymentTypeExpire[]>>(`appointments/verify/payment-methods`, payload)
			.pipe(map(response => response.data));
	}
}
