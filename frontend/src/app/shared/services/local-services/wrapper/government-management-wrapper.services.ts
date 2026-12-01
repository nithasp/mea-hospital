import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IPayerGovenmentPlanDiscountDetail } from "@shared/models/interfaces/http/IPayerGovenmentPlan";
import { PayerGovernmentManagementInfoPayload } from "@shared/models/payload/payer-government-management-info.payload";
import { PayerGovernmentPlanItemPayload } from "@shared/models/payload/payer-government-plan.payload";
import { GovernmentManagementViewModel } from "@shared/models/view/government-management.view";
import { PayerGovenmentPlanItemViewModel } from "@shared/models/view/payer-govenment-mgmt-plan";

import { GovernmentManagementHttpServices } from "../http/government-management-http.services";

@Injectable()
export class GovernmentManagementWrapperServices {
	constructor(private governmentManagementHttpServices: GovernmentManagementHttpServices) {}

	getAllGovernmentInformationItemList(filters: any): Observable<IDataV2<GovernmentManagementViewModel>> {
		return this.governmentManagementHttpServices.getGovernmentInformationItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => GovernmentManagementViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getGovernmentInformationItemById(govInfoID: number): Observable<GovernmentManagementViewModel> {
		return this.governmentManagementHttpServices
			.getGovernmentInformationItemById(govInfoID)
			.pipe(map(response => GovernmentManagementViewModel.mapFromHttpModel(response)));
	}

	createGovernmentManagementInformation(
		payload: PayerGovernmentManagementInfoPayload
	): Observable<GovernmentManagementViewModel> {
		return this.governmentManagementHttpServices
			.createGovernmentManagementInformation(payload)
			.pipe(map(response => GovernmentManagementViewModel.mapFromHttpModel(response)));
	}

	updateGovernmentManagementInformation(
		govInfoID: number,
		payload: PayerGovernmentManagementInfoPayload
	): Observable<GovernmentManagementViewModel> {
		return this.governmentManagementHttpServices
			.updateGovernmentManagementInformation(govInfoID, payload)
			.pipe(map(response => GovernmentManagementViewModel.mapFromHttpModel(response)));
	}

	getgovenmentPlanList(filters: any): Observable<IDataV2<PayerGovenmentPlanItemViewModel>> {
		return this.governmentManagementHttpServices.getGovenmentPlanList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PayerGovenmentPlanItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getIncomeDiscountList(filters: any, type: string): Observable<IDataV2<IPayerGovenmentPlanDiscountDetail>> {
		return this.governmentManagementHttpServices.getIncomeDiscountList(filters, type);
	}

	postInsurePlanItem(payload: PayerGovernmentPlanItemPayload): Observable<IBaseV2<any>> {
		return this.governmentManagementHttpServices.postInsurePlanItem(payload).pipe(map(response => response));
	}

	updateInsurePlanItem(corpPlanId: number, payload: PayerGovernmentPlanItemPayload): Observable<IBaseV2<any>> {
		return this.governmentManagementHttpServices.updateInsurePlanItem(corpPlanId, payload);
	}

	getGovenmentPlanItemById(corpPlanId: number): Observable<PayerGovenmentPlanItemViewModel> {
		return this.governmentManagementHttpServices
			.getGovenmentPlanItemById(corpPlanId)
			.pipe(map(response => PayerGovenmentPlanItemViewModel.mapFromHttpModel(response)));
	}
}
