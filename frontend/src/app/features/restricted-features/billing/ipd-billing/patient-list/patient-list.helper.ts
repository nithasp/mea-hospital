import { ChangeDetectorRef, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { PayerTypeApi } from "@shared/enums/payer-duplication.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { getCurrentInstitution, getTranslatedText, setValuetoObject } from "@shared/functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboConfig,
	IFiltersComboAutoComplete,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig,
	IFiltersComboExactDate,
	IFiltersComboCheckbox
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { ICorpPatientBillingCode } from "@shared/models/interfaces/http/ICorpPatientBillingCode";
import { IPaymentTypes } from "@shared/models/interfaces/http/IPaymentTypes";
import { IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { IpdBillingPatientViewModel } from "@shared/models/view/ipd-billing-patient.view";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { PaymentTypeWrapperService } from "@shared/services/local-services/wrapper/payment-type-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { Observable, map, of, EMPTY, forkJoin, finalize, switchMap, tap } from "rxjs";

@Injectable()
export class PatientListHelper {
	private _paymetTypeName: string;
	private _payerPlans: any;
	private _paymentType: AutoCompleteOption<IPaymentTypes>[] = [];

	constructor(
		private _patientBillingWrapperService: CorpPatientBillingCodeWrapperService,
		private _masterDataService: MasterDataService,
		private _opdWrapperService: OpdWrapperService,
		private _translocoService: TranslocoService,
		private _paymentWrapper: PaymentTypeWrapperService,
		private _companyWrapperService: CompanyWrapperService,
		private _payerTypeWrapperService: PayerTypeWrapperService,
		private _staffWrapperService: StaffWrapperService,
		private _sharedWrapperService: SharedWrapperService,
		private _wardSetupService: WardSetupWrapperService
	) {}

	getTableColumnHeaders(isAdmissionTab: boolean = false): Array<ITableColumn<IpdBillingPatientViewModel>> {
		const columns: Array<ITableColumn<IpdBillingPatientViewModel>> = [
			{
				columnLabel: this._translocoService.selectTranslate("patient_id", {}, "billing"),
				valueFieldPath: ["patientId"],
				fieldId: "patientId",
				show: true,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("admit_date_time", {}, "billing"),
				valueFieldPath: ["admitDate"],
				fieldId: "admitDate",
				show: true,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("discharge_date_time", {}, "billing"),
				valueFieldPath: ["dischargeDateTime"],
				fieldId: "dischargeDateTime",
				show: true,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("visit_date_time", {}, "billing"),
				valueFieldPath: ["visitDateTime"],
				fieldId: "visitDateTime",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("an", {}, "billing"),
				valueFieldPath: ["an"],
				fieldId: "an",
				show: true,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("profile_pic", {}, "billing"),
				valueFieldPath: ["profilePicPath"],
				fieldId: "profilePic",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_name", {}, "billing"),
				valueFieldPath: ["patientName"],
				fieldId: "patientName",
				show: true,
				disabled: true,
				formatter: (rowData: IpdBillingPatientViewModel, colDef?: any) => {
					return getTranslatedText(this._translocoService, rowData.patientName, rowData.patientNameLocal);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("citizen_passport", {}, "billing"),
				valueFieldPath: ["passport"],
				fieldId: "citizenPassport",
				show: false,
				hide: true,
				formatter: (rowData: IpdBillingPatientViewModel, colDef?: any) => {
					return `${rowData.citizenId ? rowData.citizenId : "-"} / ${rowData.passport ? rowData.passport : "-"}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("non_thai_id", {}, "billing"),
				valueFieldPath: ["nonThaiId"],
				fieldId: "nonThaiId",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("department", {}, "billing"),
				valueFieldPath: ["department"],
				fieldId: "department",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("station", {}, "billing"),
				valueFieldPath: ["stationName"],
				fieldId: "station",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("ward", {}, "billing"),
				valueFieldPath: ["wardName"],
				fieldId: "ward",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("room_no", {}, "billing"),
				valueFieldPath: ["roomNo"],
				fieldId: "roomNo",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("bed_no", {}, "billing"),
				valueFieldPath: ["bedNo"],
				fieldId: "bedNo",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("doctor", {}, "billing"),
				valueFieldPath: ["doctorName"],
				fieldId: "doctor",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("billing_code", {}, "billing"),
				valueFieldPath: ["billingCode"],
				fieldId: "billing_code",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("institution_payment", {}, "billing"),
				valueFieldPath: null,
				fieldId: "institutionPayment",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("payer_type", {}, "billing"),
				valueFieldPath: null,
				fieldId: "payerType",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("plan_name", {}, "billing"),
				valueFieldPath: null,
				fieldId: "planName",
				show: true,
				disabled: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("amount_baht", {}, "billing"),
				valueFieldPath: ["amount"],
				fieldId: "amount",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "billing"),
				valueFieldPath: null,
				fieldId: "action",
				show: true,
				disabled: true
			}
		];

		if (isAdmissionTab) {
			columns.splice(2, 1);
		}

		return columns;
	}

	getPageFilterCompactConfig(): Array<IFilterConfig> {
		const configs: Array<IFilterConfig> = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "patient_id",
							displayValue$: this._translocoService.selectTranslate("patient_id", {}, "billing"),
							value: "patient_id"
						},
						{
							id: "vn_no/an_no",
							displayValue$: this._translocoService.selectTranslate("vn_an_no", {}, "billing"),
							value: "vn_no/an_no"
						},
						{
							id: "patient_name",
							displayValue$: this._translocoService.selectTranslate("patient_name", {}, "billing"),
							value: "patient_name"
						},
						{
							id: "employee_id",
							displayValue$: this._translocoService.selectTranslate("employee_id", {}, "billing"),
							value: "employee_id"
						},
						{
							id: "doctor",
							displayValue$: this._translocoService.selectTranslate("doctor", {}, "billing"),
							value: "doctor"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		return configs;
	}

	getComboFilter(cdr: ChangeDetectorRef): Observable<IFiltersComboConfig[]> {
		return forkJoin([
			this._masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this._masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES),
			this._companyWrapperService.getFirstCompanyDetails(),
			this._staffWrapperService.getStaffType(false, StaffTypeEnum.NON_MEDICAL_STAFF),
			this._masterDataService.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
		]).pipe(
			map(([resFacilityResourceType, resStationType, resOrganization, resStaffType, resOrgStaffType]) => {
				const facilityResourceType = resFacilityResourceType.items.find(
					value => value.label === FacilityResourceTypesEnum.NURSE_STATION
				)?.idInt;
				const ipdNurseStationType = resStationType.items.find(value => value.label === NurseStationTypeEnum.IPD)?.idInt;
				const nonMedicalStationType = resStationType.items.find(
					value => value.label === NurseStationTypeEnum.NON_MEDICAL
				)?.idInt;
				const organizationUlid = resOrganization.idUlid;
				const nonMedicalStaffTypeId = resStaffType?.idInt;
				const medicalPartyTypeId = resOrgStaffType.items?.find(
					item => item.label === OrganizationStaffTypeEnum.NON_MEDICAL
				)?.idInt as number;

				const filterConfig = [
					// {
					// 	filterName$: this._translocoService.selectTranslate(filterDateText, {}, "billing"),
					// 	showTabs: false,
					// 	tabList: [
					// 		{
					// 			tabName$: of(""),
					// 			headerText$: of(""),
					// 			showHeaderText: false,
					// 			showSelectionCount: false,
					// 			tabFiltersConfig: [
					// 				{
					// 					filterType: FiltersComboEnum.EXACT_DATE,
					// 					filterConfig: {
					// 						id: "exactDate",
					// 						labelName$: this._translocoService.selectTranslate(filterDateText, {}, "billing"),
					// 						placeholderName$: this._translocoService.selectTranslate(filterDateText, {}, "billing"),
					// 						hasPlaceholder: true
					// 					} as IFiltersComboExactDate
					// 				}
					// 			] as Array<IFiltersComboTabFiltersConfig>
					// 		}
					// 	] as Array<IFiltersComboTabListConfig>
					// },
					{
						filterName$: this._translocoService.selectTranslate("department_station", {}, "billing"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: of(""),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "department",
											labelName$: this._translocoService.selectTranslate("department", {}, "billing"),
											isPaginatedData: true,
											isAsyncData: false,
											multiple: false,
											options: [],
											isSearchable: false,
											isApiBased: true,
											apiCall: true,
											showSelectionCount: true,
											apiCall$: (pageConfig: any, search: string) => {
												setValuetoObject(pageConfig, "q.filters.status", true);
												setValuetoObject(pageConfig, "q.searches", { ...pageConfig?.q?.searches, department: search });
												return this._opdWrapperService
													.getDepartmentForAutoComplete(pageConfig)
													.pipe(finalize(() => cdr.markForCheck()));
											}
										} as IFiltersComboAutoComplete<any>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "station",
											labelName$: this._translocoService.selectTranslate("station", {}, "billing"),
											isPaginatedData: true,
											isAsyncData: false,
											multiple: false,
											isDependent: true,
											dependentId: "department",
											isSearchable: false,
											showSelectionCount: true,
											apiCall: true,
											isApiBased: true,
											options: [],
											apiCall$: (pageConfig: any, search: string) => {
												if (!pageConfig?.q?.filters?.department) return EMPTY;

												setValuetoObject(pageConfig, "q.filters.departmentIdUlids", [
													pageConfig?.q?.filters?.department
												]);
												setValuetoObject(pageConfig, "q.filters.facilityResourceType", facilityResourceType);
												setValuetoObject(pageConfig, "q.filters.hospital", getCurrentInstitution());
												setValuetoObject(pageConfig, "q.filters.status", true);
												setValuetoObject(pageConfig, "q.searches", { ...pageConfig?.q?.searches, title: search });
												return this._opdWrapperService
													.getAllNurseStationsForAutoComplete(pageConfig)
													.pipe(finalize(() => cdr.markForCheck()));
											}
										} as any as IFiltersComboAutoComplete<any>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "ward",
											labelName$: this._translocoService.selectTranslate("ward", {}, "billing"),
											multiple: false,
											isDependent: true,
											dependentId: "station",
											isSearchable: true,
											isApiBased: true,
											isV2Apis: true,
											pageConfigV2: {
												page_no: 1,
												page_size: DEFAULT_PAGE_SIZE
											},
											apiCallV2$: (pageConfig: any) => {
												if (!pageConfig?.station) return EMPTY;

												pageConfig.station_uuid = pageConfig?.station;

												return this._wardSetupService
													.getAllWardForAutoComplete(pageConfig)
													.pipe(finalize(() => cdr.markForCheck()));
											}
										} as any as IFiltersComboAutoComplete<IWardSetupWard>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "room",
											labelName$: this._translocoService.selectTranslate("room_no", {}, "billing"),
											multiple: false,
											isDependent: true,
											dependentId: "ward",
											isSearchable: true,
											isApiBased: true,
											isV2Apis: true,
											pageConfigV2: {
												page_no: 1,
												page_size: DEFAULT_PAGE_SIZE
											},
											apiCallV2$: (pageConfig: any) => {
												if (!pageConfig?.ward) return EMPTY;

												pageConfig.ward_id = pageConfig?.ward;

												return this._wardSetupService
													.getInPatientRoomForAutocomplete(pageConfig)
													.pipe(finalize(() => cdr.markForCheck()));
											}
										} as any as IFiltersComboAutoComplete<IWardSetupWard>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "bed",
											labelName$: this._translocoService.selectTranslate("bed_no", {}, "billing"),
											multiple: false,
											isDependent: true,
											dependentId: "room",
											isSearchable: true,
											isApiBased: true,
											isV2Apis: true,
											pageConfigV2: {
												page_no: 1,
												page_size: DEFAULT_PAGE_SIZE
											},
											apiCallV2$: (pageConfig: any) => {
												if (!pageConfig?.room) return EMPTY;

												pageConfig.search_in = "room_number";
												pageConfig.search_text = pageConfig?.room ?? "";

												return this._wardSetupService
													.getInPatientRoomForAutocomplete(pageConfig)
													.pipe(finalize(() => cdr.markForCheck()));
											}
										} as any as IFiltersComboAutoComplete<IWardSetupWard>
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					},
					{
						filterName$: this._translocoService.selectTranslate("billing_payer_type", {}, "billing"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: of(""),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "billingCode",
											labelName$: this._translocoService.selectTranslate("billing_code", {}, "billing"),
											multiple: false,
											isSearchable: true,
											isApiBased: true,
											isV2Apis: true,
											pageConfigV2: {
												page_no: 1,
												page_size: DEFAULT_PAGE_SIZE
											},
											apiCallV2$: (pageConfig: any) => {
												return this._patientBillingWrapperService.getatientBillingItemAutocomplete(pageConfig).pipe(
													map(element => {
														return {
															...element,
															content: ((element as any)?.content ?? []).map((item: { id: any; value: any }) => {
																item.id = item.value;

																return item;
															})
														};
													}),
													finalize(() => cdr.markForCheck())
												);
											}
										} as any as IFiltersComboAutoComplete<ICorpPatientBillingCode>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "payerType",
											labelName$: this._translocoService.selectTranslate("payer_type", {}, "billing"),
											isPaginatedData: true,
											isAsyncData: false,
											multiple: false,
											isSearchable: false,
											showSelectionCount: true,
											apiCall: true,
											isApiBased: true,
											options: [],
											apiCall$: (pageConfig: any, search: string) => {
												return this._paymentWrapper.getPaymentTypes(organizationUlid).pipe(
													tap(res => {
														this._paymentType = res;
													}),
													finalize(() => cdr.markForCheck())
												);
											}
										} as any as IFiltersComboAutoComplete<any>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "payerPlans",
											labelName$: this._translocoService.selectTranslate("company_name", {}, "billing"),
											multiple: false,
											isDependent: true,
											dependentId: "payerType",
											isSearchable: true,
											isApiBased: true,
											isV2Apis: true,
											pageConfigV2: {
												page_no: 1,
												page_size: DEFAULT_PAGE_SIZE
											},
											apiCallV2$: pageConfig => {
												if (!this._paymentType.length) {
													return EMPTY;
												}

												return of(this._paymentType).pipe(
													switchMap(res => {
														const selectedPayerType = res.find(element => element.id === pageConfig.payerType);
														if (
															selectedPayerType?.value !== PaymentTypeEnum.GOVERNMENT_MANAGEMENT &&
															selectedPayerType?.value !== PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT &&
															selectedPayerType?.value !== PaymentTypeEnum.INSURANCE
														) {
															return of([]);
														} else {
															const filters: ICommonFiltersV2 | any = {};
															let obs$: Observable<any>;

															if (selectedPayerType?.value === PaymentTypeEnum.GOVERNMENT_MANAGEMENT) {
																filters.payer_type = PaymentTypeEnum.GOVERNMENT_MANAGEMENT;
																this._paymetTypeName = PayerTypeApi.GOVERNMENT_MANAGEMENT;

																obs$ = this._payerTypeWrapperService.getGovernmentForAutocomplete(filters);
															} else if (selectedPayerType?.value === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT) {
																filters.payer_type = PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT;
																this._paymetTypeName = PayerTypeApi.CORPORATE_COMPANY_CONTRACT;

																obs$ = this._payerTypeWrapperService.getCompanyContractForAutocomplete(filters);
															} else {
																filters.payer_type = PaymentTypeEnum.INSURANCE;
																this._paymetTypeName = PayerTypeApi.INSURANCE_MANAGEMENT;

																obs$ = this._payerTypeWrapperService.getInsuranceForAutocomplete(filters);
															}

															return obs$.pipe(
																finalize(() => cdr.markForCheck()),
																tap(res => {
																	this._payerPlans = res;
																})
															);
														}
													})
												);
											}
										}
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "planName",
											labelName$: this._translocoService.selectTranslate("plan_name", {}, "billing"),
											multiple: false,
											isDependent: true,
											dependentId: "payerPlans",
											isSearchable: true,
											isApiBased: true,
											isV2Apis: true,
											pageConfigV2: {
												page_no: 1,
												page_size: DEFAULT_PAGE_SIZE
											},
											apiCallV2$: pageConfig => {
												pageConfig.payer_type = this._paymetTypeName;

												const payerPlan = this._payerPlans?.content?.filter(
													(item: { id: any }) => item.id === pageConfig.payerPlans
												)[0];

												if (!payerPlan) {
													return EMPTY;
												}

												pageConfig.company_id = payerPlan?.data?.company_id ?? payerPlan?.data?.goverment_id;

												return this._payerTypeWrapperService.getCompanyPlanApi(pageConfig).pipe(
													finalize(() => cdr.markForCheck()),
													map(element => {
														return {
															...element,
															content: ((element as any)?.content ?? []).map((item: { id: any; value: any }) => {
																item.id = item.value;

																return item;
															})
														};
													})
												);
											}
										}
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					},
					{
						filterName$: this._translocoService.selectTranslate("counter_cashier_and_cashier_user", {}, "billing"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: of(""),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "counterCashier",
											labelName$: this._translocoService.selectTranslate("counter_cashier", {}, "billing"),
											isPaginatedData: true,
											isAsyncData: true,
											multiple: false,
											isSearchable: true,
											showSelectionCount: true,
											apiCall: true,
											isApiBased: true,
											options: [],
											apiCall$: (pageConfig: any, search: string) => {
												setValuetoObject(pageConfig, "q.filters.facilityResourceType", facilityResourceType);
												setValuetoObject(pageConfig, "q.filters.stationType", nonMedicalStationType);
												setValuetoObject(pageConfig, "q.filters.status", true);
												setValuetoObject(pageConfig, "q.searches", { ...pageConfig?.q?.searches, title: search });

												return this._opdWrapperService
													.getAllNurseStationsForAutoComplete(pageConfig)
													.pipe(finalize(() => cdr.markForCheck()));
											}
										} as any as IFiltersComboAutoComplete<any>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "cashierUser",
											labelName$: this._translocoService.selectTranslate("cashier_user", {}, "billing"),
											isPaginatedData: true,
											isAsyncData: true,
											multiple: false,
											isDependent: true,
											dependentId: "counterCashier",
											isSearchable: true,
											showSelectionCount: true,
											apiCall: true,
											isApiBased: true,
											options: [],
											apiCall$: (pageConfig: any, search: string) => {
												if (!pageConfig?.q?.filters?.counterCashier) return EMPTY;

												setValuetoObject(pageConfig, "q.filters.departmentIdUlids", [
													pageConfig?.q?.filters?.counterCashier
												]);
												setValuetoObject(pageConfig, "q.filters.organizationIdUlid", organizationUlid);
												setValuetoObject(pageConfig, "q.filters.nonMedicalPartyType", nonMedicalStaffTypeId);
												setValuetoObject(pageConfig, "q.filters.status", true);
												setValuetoObject(pageConfig, "q.searches", {
													...pageConfig?.q?.searches,
													staffFullName: search,
													staffId: search
												});

												return this._staffWrapperService
													.getOrganizationStaffsForAutocomplete(organizationUlid, pageConfig)
													.pipe(finalize(() => cdr.markForCheck()));
											}
										} as any as IFiltersComboAutoComplete<any>
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					}
					// {
					// 	filterName$: this._translocoService.selectTranslate("outstanding_payment", {}, "billing"),
					// 	showTabs: false,
					// 	tabList: [
					// 		{
					// 			tabName$: of(""),
					// 			headerText$: of(""),
					// 			showHeaderText: false,
					// 			showSelectionCount: false,
					// 			tabFiltersConfig: [
					// 				{
					// 					filterType: FiltersComboEnum.GROUP_CHECKBOX,
					// 					filterConfig: {
					// 						labelName$: this._translocoService.selectTranslate("outstanding_payment", {}, "billing"),
					// 						isPaginatedData: true,
					// 						id: "outstandingPayment",
					// 						isAsyncData: true,
					// 						showSelectionCount: true,
					// 						multiple: true,
					// 						dataObs$: () => {
					// 							return this._sharedWrapperService.getEnumTypeComboFilter({
					// 								enum_type: EnumTypesApiEnum.PATIENT_REGISTRATION_STATUS
					// 							});
					// 						}
					// 					} as IFiltersComboCheckbox<any>
					// 				}
					// 			] as Array<IFiltersComboTabFiltersConfig>
					// 		}
					// 	] as Array<IFiltersComboTabListConfig>
					// },
					// {
					// 	filterName$: this._translocoService.selectTranslate("doctor", {}, "billing"),
					// 	showTabs: false,
					// 	tabList: [
					// 		{
					// 			tabName$: of(""),
					// 			headerText$: of(""),
					// 			showHeaderText: false,
					// 			showSelectionCount: false,
					// 			tabFiltersConfig: [
					// 				{
					// 					filterType: FiltersComboEnum.AUTOCOMPLETE,
					// 					filterConfig: {
					// 						id: "doctor",
					// 						labelName$: this._translocoService.selectTranslate("doctor", {}, "billing"),
					// 						isPaginatedData: true,
					// 						isAsyncData: false,
					// 						multiple: false,
					// 						options: [],
					// 						isSearchable: false,
					// 						isApiBased: true,
					// 						apiCall: true,
					// 						showSelectionCount: true,
					// 						apiCall$: (pageConfig: any, search: string) => {
					// 							setValuetoObject(pageConfig, "q.filters.departmentIdUlids", [pageConfig.department ?? ""]);
					// 							setValuetoObject(pageConfig, "q.filters.facilityResourceType", facilityResourceType);
					// 							setValuetoObject(pageConfig, "q.filters.hospital", getCurrentInstitution());
					// 							setValuetoObject(pageConfig, "q.filters.status", true);
					// 							setValuetoObject(pageConfig, "q.searches", {
					// 								...pageConfig?.q?.searches,
					// 								staffFullName: search
					// 							});

					// 							return this._opdWrapperService
					// 								.getAllDoctorListForAutocomplete(organizationUlid, pageConfig)
					// 								.pipe(finalize(() => cdr.markForCheck()));
					// 						}
					// 					} as IFiltersComboAutoComplete<any>
					// 				}
					// 			] as Array<IFiltersComboTabFiltersConfig>
					// 		}
					// 	] as Array<IFiltersComboTabListConfig>
					// }
				];
				return filterConfig;
			})
		);
	}
}
