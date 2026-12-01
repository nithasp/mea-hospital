import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IPayerInsurePlanDiscountDetail } from "@shared/models/interfaces/http/IPayerInsuranceMgmt";
import { PayerInsuranceMgtItemPayload } from "@shared/models/payload/payer-insurance-mgmt.payload";
import { PayerInsurancePlanItemPayload } from "@shared/models/payload/payer-insurance-plan.payload";
import { InsuranceManagementViewModel } from "@shared/models/view/insurance-management.view";
import { PayerInsurePlanItemViewModel } from "@shared/models/view/payer-insurance-mgmt.view";

import { InsuranceManagementHttpServices } from "../http/insurance-management-http.services";

@Injectable()
export class InsuranceManagementWrapperServices {
	constructor(private insuranceManagementHttpServices: InsuranceManagementHttpServices) {}

	getAllInsuranceItemList(filters: any): Observable<IDataV2<InsuranceManagementViewModel>> {
		return this.insuranceManagementHttpServices.getInsuranceInformationItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => InsuranceManagementViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getInsuranceItemById(insuranceItemId: number): Observable<InsuranceManagementViewModel> {
		return this.insuranceManagementHttpServices
			.getInsuranceItemById(insuranceItemId)
			.pipe(map(response => InsuranceManagementViewModel.mapFromHttpModel(response)));
	}

	getInsurePlanList(filters: any): Observable<IDataV2<PayerInsurePlanItemViewModel>> {
		return this.insuranceManagementHttpServices.getInsurePlanList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PayerInsurePlanItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	postInsurePlanList(payload: PayerInsurancePlanItemPayload): Observable<IBaseV2<string>> {
		return this.insuranceManagementHttpServices.postInsurePlanList(payload);
	}

	updateInsurePlanList(corpPlanId: number, payload: PayerInsurancePlanItemPayload): Observable<IBaseV2<any>> {
		return this.insuranceManagementHttpServices.updateInsurePlanList(corpPlanId, payload);
	}

	getInsurancePlanListById(insurePlanId: number): Observable<PayerInsurePlanItemViewModel> {
		return this.insuranceManagementHttpServices
			.getInsurancePlanListById(insurePlanId)
			.pipe(map(response => PayerInsurePlanItemViewModel.mapFromHttpModel(response)));
	}

	getIncomeDiscountList(filters: any, type: string): Observable<IDataV2<IPayerInsurePlanDiscountDetail>> {
		return this.insuranceManagementHttpServices.getIncomeDiscountList(filters, type);
	}

	postNewInsuranceList(payload: PayerInsuranceMgtItemPayload): Observable<InsuranceManagementViewModel> {
		return this.insuranceManagementHttpServices
			.postNewInsuranceList(payload)
			.pipe(map(response => InsuranceManagementViewModel.mapFromHttpModel(response)));
	}

	updateInsuranceListbyId(
		insureId: number,
		payload: PayerInsuranceMgtItemPayload
	): Observable<InsuranceManagementViewModel> {
		return this.insuranceManagementHttpServices
			.updateInsuranceListById(insureId, payload)
			.pipe(map(response => InsuranceManagementViewModel.mapFromHttpModel(response)));
	}
}
