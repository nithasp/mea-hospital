import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IGovernmentManagement } from "@shared/models/interfaces/http/IGovernmentManagement";
import { IInsuranceManagement } from "@shared/models/interfaces/http/IInsuranceManagement";
import {
	IPayerCorpBasicInfo,
	IPayerCorpDiscountDetail,
	IPayerCorpPlan,
	IPayerInfoCompanyDetails
} from "@shared/models/interfaces/http/IPayerCompanyContractMgmt";
import { IInsuranceCcCompanies } from "@shared/models/interfaces/http/IPaymentTypes";
import { PayerCompanyContractMgtItemPayload } from "@shared/models/payload/payer-company-contract-mgmt.payload";
import { PayerCorpPlanItemPayload } from "@shared/models/payload/payer-corporate-plan.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class PayerTypeHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}
	getCompanyContractCompanies(pageConfig: ICommonFilters): Observable<IPageableData<IInsuranceCcCompanies>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IInsuranceCcCompanies>>>(`company-contract/companies`, setFilter(pageConfig))
			.pipe(map(response => response?.data));
	}

	getCorpContractCompanies(filters: any): Observable<IDataV2<IPayerInfoCompanyDetails>> {
		return this.baseGatewayHttpService
			.get<IBase<IDataV2<IPayerInfoCompanyDetails>>>(`company_contract_management/information`, setFilter(filters))
			.pipe(map(response => response?.data));
	}

	getCorpContractCompanieDetail(id: any, filters: any): Observable<IDataV2<IPayerInfoCompanyDetails>> {
		return this.baseGatewayHttpService
			.get<IBase<IDataV2<IPayerInfoCompanyDetails>>>(
				`company_contract_management/information/${id}`,
				setFilter(filters)
			)
			.pipe(map(response => response?.data));
	}

	getCorporatePlanList(filters: any): Observable<IDataV2<IPayerCorpPlan>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPayerCorpPlan>>>(`company_contract_management/plan`, filters)
			.pipe(map(response => response.data));
	}

	getCorporatePlanListById(corpPlanId: number): Observable<IPayerCorpPlan> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPayerCorpPlan>>(`company_contract_management/plan/${corpPlanId}`)
			.pipe(map(response => response.data));
	}

	postCorporatePlanList(payload: PayerCorpPlanItemPayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`company_contract_management/plan`, payload)
			.pipe(map(response => response.data));
	}

	updateCorporatePlanList(corpPlanId: number, payload: PayerCorpPlanItemPayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`company_contract_management/plan/${corpPlanId}`, payload)
			.pipe(map(response => response.data));
	}

	getInsuranceInformationItemList(filters: any): Observable<IDataV2<IInsuranceManagement>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInsuranceManagement>>>(`insurance_management/information`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getGovernmentInformationItemList(filters: any): Observable<IDataV2<IGovernmentManagement>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IGovernmentManagement>>>(`government_management/information`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getIncomeDiscountList(filters: any, type: string): Observable<IDataV2<IPayerCorpDiscountDetail>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPayerCorpDiscountDetail>>>(`${type}/plan/income_type`, filters)
			.pipe(map(response => response.data));
	}

	postCorporateNewCompanyitem(payload: PayerCompanyContractMgtItemPayload): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IPayerCorpBasicInfo>>(`company_contract_management/information`, payload)
			.pipe(map(response => response.data));
	}

	updateCorporateById(corpId: number, payload: PayerCompanyContractMgtItemPayload): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IPayerCorpBasicInfo>>(`company_contract_management/information/${corpId}`, payload)
			.pipe(map(response => response.data));
	}

	getCorporatItemById(corpId: number): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPayerCorpBasicInfo>>(`company_contract_management/information/${corpId}`)
			.pipe(map(response => response.data));
	}

	getCompanyContractInformationItemList(filters: any): Observable<IDataV2<IPayerInfoCompanyDetails>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPayerInfoCompanyDetails>>>(`company_contract_management/information`, setFilter(filters))
			.pipe(map(response => response.data));
	}
}
