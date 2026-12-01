import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IInsuranceManagement } from "@shared/models/interfaces/http/IInsuranceManagement";
import { IPayerInsurePlan, IPayerInsurePlanDiscountDetail } from "@shared/models/interfaces/http/IPayerInsuranceMgmt";
import { PayerInsuranceMgtItemPayload } from "@shared/models/payload/payer-insurance-mgmt.payload";
import { PayerInsurancePlanItemPayload } from "@shared/models/payload/payer-insurance-plan.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class InsuranceManagementHttpServices {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getInsuranceInformationItemList(filters: any): Observable<IDataV2<IInsuranceManagement>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInsuranceManagement>>>(`insurance_management/information`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getInsuranceItemById(insuranceItemId: number): Observable<IInsuranceManagement> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IInsuranceManagement>>(`insurance_management/information/${insuranceItemId}`)
			.pipe(map(response => response.data));
	}

	getInsurePlanList(filters: any): Observable<IDataV2<IPayerInsurePlan>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPayerInsurePlan>>>(`insurance_management/plan`, filters)
			.pipe(map(response => response.data));
	}

	postInsurePlanList(payload: PayerInsurancePlanItemPayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`insurance_management/plan`, payload)
			.pipe(map(response => response.data));
	}

	updateInsurePlanList(corpPlanId: number, payload: PayerInsurancePlanItemPayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`insurance_management/plan/${corpPlanId}`, payload)
			.pipe(map(response => response.data));
	}

	getInsurancePlanListById(corpPlanId: number): Observable<IPayerInsurePlan> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPayerInsurePlan>>(`insurance_management/plan/${corpPlanId}`)
			.pipe(map(response => response.data));
	}

	getIncomeDiscountList(filters: any, type: string): Observable<IDataV2<IPayerInsurePlanDiscountDetail>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPayerInsurePlanDiscountDetail>>>(`${type}/plan/income_type`, filters)
			.pipe(map(response => response.data));
	}

	postNewInsuranceList(payload: PayerInsuranceMgtItemPayload): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IInsuranceManagement>>(`insurance_management/information`, payload)
			.pipe(map(response => response.data));
	}

	updateInsuranceListById(insureId: number, payload: PayerInsuranceMgtItemPayload): Observable<IInsuranceManagement> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IInsuranceManagement>>(`insurance_management/information/${insureId}`, payload)
			.pipe(map(response => response.data));
	}
}
