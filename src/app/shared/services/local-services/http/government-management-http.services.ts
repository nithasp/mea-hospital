import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IGovernmentManagement } from "@shared/models/interfaces/http/IGovernmentManagement";
import {
	IPayerGovenmentPlan,
	IPayerGovenmentPlanDiscountDetail
} from "@shared/models/interfaces/http/IPayerGovenmentPlan";
import { PayerGovernmentManagementInfoPayload } from "@shared/models/payload/payer-government-management-info.payload";
import { PayerGovernmentPlanItemPayload } from "@shared/models/payload/payer-government-plan.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class GovernmentManagementHttpServices {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getGovernmentInformationItemList(filters: any): Observable<IDataV2<IGovernmentManagement>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IGovernmentManagement>>>(`government_management/information`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getGovernmentInformationItemById(govInfoID: number): Observable<IGovernmentManagement> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IGovernmentManagement>>(`government_management/information/${govInfoID}`)
			.pipe(map(response => response.data));
	}

	createGovernmentManagementInformation(
		payload: PayerGovernmentManagementInfoPayload
	): Observable<IGovernmentManagement> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IGovernmentManagement>>(`government_management/information`, payload)
			.pipe(map(response => response.data));
	}

	updateGovernmentManagementInformation(
		govInfoID: number,
		payload: PayerGovernmentManagementInfoPayload
	): Observable<IGovernmentManagement> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IGovernmentManagement>>(`government_management/information/${govInfoID}`, payload)
			.pipe(map(response => response.data));
	}

	getGovenmentPlanList(filters: any): Observable<IDataV2<IPayerGovenmentPlan>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPayerGovenmentPlan>>>(`government_management/plan`, filters)
			.pipe(map(response => response.data));
	}

	getIncomeDiscountList(filters: any, type: string): Observable<IDataV2<IPayerGovenmentPlanDiscountDetail>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPayerGovenmentPlanDiscountDetail>>>(`${type}/plan/income_type`, filters)
			.pipe(map(response => response.data));
	}

	postInsurePlanItem(payload: PayerGovernmentPlanItemPayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`government_management/plan`, payload)
			.pipe(map(response => response.data));
	}

	updateInsurePlanItem(governPlanId: number, payload: PayerGovernmentPlanItemPayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`government_management/plan/${governPlanId}`, payload)
			.pipe(map(response => response.data));
	}

	getGovenmentPlanItemById(governPlanId: number): Observable<IPayerGovenmentPlan> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPayerGovenmentPlan>>(`government_management/plan/${governPlanId}`)
			.pipe(map(response => response.data));
	}
}
