import { catchError, EMPTY, forkJoin, map, Observable, of } from "rxjs";

import { Injectable, Optional } from "@angular/core";
import { PayerTypeApi } from "@shared/enums/payer-duplication.enum";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IGovernmentManagement } from "@shared/models/interfaces/http/IGovernmentManagement";
import { IInsuranceManagement } from "@shared/models/interfaces/http/IInsuranceManagement";
import {
	IPayerCorpDiscountDetail,
	IPayerInfoCompanyDetails
} from "@shared/models/interfaces/http/IPayerCompanyContractMgmt";
import { PayerCompanyContractMgtItemPayload } from "@shared/models/payload/payer-company-contract-mgmt.payload";
import { PayerCorpPlanItemPayload } from "@shared/models/payload/payer-corporate-plan.payload";
import {
	PayerCompanyContractMgtItemViewModel,
	PayerCorpPlanItemViewModel
} from "@shared/models/view/payer-company-contract-mgmt.view";
import { PayerGovenmentPlanItemViewModel } from "@shared/models/view/payer-govenment-mgmt-plan";
import { PayerInsurePlanItemViewModel } from "@shared/models/view/payer-insurance-mgmt.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { PayerTypeHttpService } from "../http/payer-type-http.service";

import { GovernmentManagementWrapperServices } from "./government-management-wrapper.services";
import { InsuranceManagementWrapperServices } from "./insurance-management-wrapper.services";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";

@Injectable()
export class PayerTypeWrapperService {
	constructor(
		private payerTypeHttpService: PayerTypeHttpService,
		private autocompleteService: AutocompleteService,
		@Optional() private _insuranceManagementWrapperServices: InsuranceManagementWrapperServices,
		@Optional() private _governmentManagementWrapperServices: GovernmentManagementWrapperServices
	) {}

	getCorporatePlanList(filters: any): Observable<IDataV2<PayerCorpPlanItemViewModel>> {
		return this.payerTypeHttpService.getCorporatePlanList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PayerCorpPlanItemViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getCorporatePlanListById(corpPlanId: number): Observable<PayerCorpPlanItemViewModel> {
		return this.payerTypeHttpService
			.getCorporatePlanListById(corpPlanId)
			.pipe(map(response => PayerCorpPlanItemViewModel.mapFromHttpModel(response)));
	}

	postCorporatePlanList(payload: PayerCorpPlanItemPayload): Observable<IBaseV2<string>> {
		return this.payerTypeHttpService.postCorporatePlanList(payload);
	}

	updateCorporatePlanList(corpPlanId: number, payload: PayerCorpPlanItemPayload): Observable<IBaseV2<string>> {
		return this.payerTypeHttpService.updateCorporatePlanList(corpPlanId, payload);
	}

	// TODO:: integration
	getCorpContractList(filters: any): Observable<IDataV2<PayerCompanyContractMgtItemViewModel>> {
		return this.payerTypeHttpService.getCorpContractCompanies(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						PayerCompanyContractMgtItemViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getInsuranceForAutocomplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<IInsuranceManagement>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IInsuranceManagement>(
			this.payerTypeHttpService.getInsuranceInformationItemList(filters),
			item => AutoCompleteOption.mapData<IInsuranceManagement>(item, ["id"], ["company_name"], ["company_name_local"])
		);
	}

	getGovernmentForAutocomplete(
		filters: ICommonFiltersV2 = {}
	): Observable<AutoCompleteOption<IGovernmentManagement>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IGovernmentManagement>(
			this.payerTypeHttpService.getGovernmentInformationItemList(filters),
			item =>
				AutoCompleteOption.mapData<IGovernmentManagement>(item, ["id"], ["goverment_name"], ["goverment_name_local"])
		);
	}

	getCompanyContractForAutocomplete(
		filters: ICommonFiltersV2 = {}
	): Observable<AutoCompleteOption<IPayerInfoCompanyDetails>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IPayerInfoCompanyDetails>(
			this.payerTypeHttpService.getCompanyContractInformationItemList(filters),
			item =>
				AutoCompleteOption.mapData<IPayerInfoCompanyDetails>(item, ["id"], ["company_name"], ["company_name_local"])
		);
	}

	getCompanyNameApi(filters: any): Observable<any> {
		let observable: Observable<any>;

		switch (filters.payer_type) {
			case PayerTypeApi.INSURANCE_MANAGEMENT:
				observable = this.getInsuranceForAutocomplete(filters);
				break;
			case PayerTypeApi.CORPORATE_COMPANY_CONTRACT:
				observable = this.getCompanyContractForAutocomplete(filters);
				break;
			case PayerTypeApi.GOVERNMENT_MANAGEMENT:
				observable = this.getGovernmentForAutocomplete(filters);
				break;
			case PayerTypeApi.SELF_PAY_MANAGEMENT:
				observable = of("Company Name for Type 3");
				break;
			default:
				observable = this.getInsuranceForAutocomplete(filters);
				break;
		}

		return observable;
	}

	getCompanyPlanApi(
		filters: any
	): Observable<
		AutoCompleteOption<PayerInsurePlanItemViewModel | PayerCorpPlanItemViewModel | PayerGovenmentPlanItemViewModel>[]
	> {
		let observable: Observable<
			IDataV2<PayerInsurePlanItemViewModel | PayerCorpPlanItemViewModel | PayerGovenmentPlanItemViewModel>
		>;

		switch (filters.payer_type) {
			case PayerTypeApi.INSURANCE_MANAGEMENT:
				observable = this._insuranceManagementWrapperServices.getInsurePlanList(filters);
				break;
			case PayerTypeApi.CORPORATE_COMPANY_CONTRACT:
				observable = this.getCorporatePlanList(filters);
				break;
			case PayerTypeApi.GOVERNMENT_MANAGEMENT:
				observable = this._governmentManagementWrapperServices.getgovenmentPlanList(filters);
				break;
			default:
				observable = EMPTY;
				break;
		}

		delete filters.payer_type;

		return this.autocompleteService.getAutocompleteOptionsV2(observable, item =>
			AutoCompleteOption.mapData<
				PayerInsurePlanItemViewModel | PayerCorpPlanItemViewModel | PayerGovenmentPlanItemViewModel
			>(item, ["id"], ["plan_name"], ["plan_name_local"])
		);
	}

	getPayorPlansApi(
		filters: any,
		selectedPaymentType: Map<PaymentTypeEnum, boolean> = new Map()
	): Observable<
		AutoCompleteOption<PayerInsurePlanItemViewModel | PayerCorpPlanItemViewModel | PayerGovenmentPlanItemViewModel>[]
	> {
		if (!selectedPaymentType.size) {
			selectedPaymentType.set(PaymentTypeEnum.INSURANCE, true);
			selectedPaymentType.set(PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT, true);
			selectedPaymentType.set(PaymentTypeEnum.GOVERNMENT_MANAGEMENT, true);
		}
		const observable = forkJoin([
			selectedPaymentType.has(PaymentTypeEnum.INSURANCE)
				? this._insuranceManagementWrapperServices.getInsurePlanList(filters)
				: of({
						content: []
				  } as any as IDataV2<PayerInsurePlanItemViewModel>),
			selectedPaymentType.has(PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT)
				? this.getCorporatePlanList(filters)
				: of({
						content: []
				  } as any as IDataV2<PayerCorpPlanItemViewModel>),
			selectedPaymentType.has(PaymentTypeEnum.GOVERNMENT_MANAGEMENT)
				? this._governmentManagementWrapperServices.getgovenmentPlanList(filters)
				: of({
						content: []
				  } as any as IDataV2<PayerGovenmentPlanItemViewModel>)
		]).pipe(
			map(([resInsurancePlan, resCorporatePlan, resGovermentPlan]) => {
				const res: IDataV2<
					PayerInsurePlanItemViewModel | PayerCorpPlanItemViewModel | PayerGovenmentPlanItemViewModel
				> = {
					total_elements: Math.max(
						(resGovermentPlan as any).total_elements ?? 0,
						(resInsurancePlan as any).total_elements ?? 0,
						(resCorporatePlan as any).total_elements ?? 0
					),
					total_pages: Math.max(
						(resGovermentPlan as any).total_pages ?? 0,
						(resInsurancePlan as any).total_pages ?? 0,
						(resCorporatePlan as any).total_pages ?? 0
					),
					content: [
						...(resInsurancePlan?.content ?? []),
						...(resCorporatePlan?.content ?? []),
						...(resGovermentPlan?.content ?? [])
					]
				} as any;

				return res;
			})
		);

		return this.autocompleteService.getAutocompleteOptionsV2(observable, item =>
			AutoCompleteOption.mapData<
				PayerInsurePlanItemViewModel | PayerCorpPlanItemViewModel | PayerGovenmentPlanItemViewModel
			>(item, ["id"], ["plan_name"], ["plan_name_local"])
		);
	}

  getCompanyName(filters: ICommonFiltersV2 | any) {
		return forkJoin([
			this.getGovernmentForAutocomplete(filters).pipe(
				catchError(err =>
					of({
						content: []
					})
				)
			),
			this.getInsuranceForAutocomplete(filters).pipe(
				catchError(err =>
					of({
						content: []
					})
				)
			),
			this.getCompanyContractForAutocomplete(filters).pipe(
				catchError(err =>
					of({
						content: []
					})
				)
			)
		]).pipe(
			map(([resGovernmentPlan, resInsurancePlan, resCompanyContractPlan]) => {
				const result: any = {
					content: [
						...(resGovernmentPlan as any).content,
						...(resInsurancePlan as any).content,
						...(resCompanyContractPlan as any).content
					],
					total_elements: Math.max(
						(resGovernmentPlan as any).total_elements ?? 0,
						(resInsurancePlan as any).total_elements ?? 0,
						(resCompanyContractPlan as any).total_elements ?? 0
					),
					total_pages: Math.max(
						(resGovernmentPlan as any).total_pages ?? 0,
						(resInsurancePlan as any).total_pages ?? 0,
						(resCompanyContractPlan as any).total_pages ?? 0
					)
				};

				return result;
			})
		);
	}

	getCorpContractCompanieDetail(id: any, filters: any): any {
		return this.payerTypeHttpService.getCorpContractCompanieDetail(id, filters).pipe(
			map(response => {
				const mappedDetail = PayerCompanyContractMgtItemViewModel.mapDetailFromHttpModel(response);

				return mappedDetail;
			})
		);
	}

	getIncomeDiscountList(filters: any, type: string): Observable<IDataV2<IPayerCorpDiscountDetail>> {
		return this.payerTypeHttpService.getIncomeDiscountList(filters, type);
	}

	postCorporateNewCompanyList(
		payload: PayerCompanyContractMgtItemPayload
	): Observable<PayerCompanyContractMgtItemViewModel> {
		return this.payerTypeHttpService
			.postCorporateNewCompanyitem(payload)
			.pipe(map(response => PayerCompanyContractMgtItemViewModel.mapFromHttpModel(response)));
	}

	updateCorpContractCompanyListById(
		corpId: number,
		payload: PayerCompanyContractMgtItemPayload
	): Observable<PayerCompanyContractMgtItemViewModel> {
		return this.payerTypeHttpService
			.updateCorporateById(corpId, payload)
			.pipe(map(response => PayerCompanyContractMgtItemViewModel.mapFromHttpModel(response)));
	}

	getCorpContractCompanyItemById(corpId: number): Observable<PayerCompanyContractMgtItemViewModel> {
		return this.payerTypeHttpService
			.getCorporatItemById(corpId)
			.pipe(map(response => PayerCompanyContractMgtItemViewModel.mapFromHttpModel(response)));
	}
}
