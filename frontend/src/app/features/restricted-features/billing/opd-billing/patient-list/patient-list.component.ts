import { ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { BillingOpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PayerTypeApi } from "@shared/enums/payer-duplication.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import {
	formatLocalDateTime,
	getCurrentInstitution,
	getCurrentLocalDateTime,
	getTranslatedText,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboAutoComplete,
	IFiltersComboConfig,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { ICorpPatientBillingCode } from "@shared/models/interfaces/http/ICorpPatientBillingCode";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IPaymentTypes } from "@shared/models/interfaces/http/IPaymentTypes";
import { OPDBillingPatientViewModel } from "@shared/models/view/opd-billing.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { PaymentTypeWrapperService } from "@shared/services/local-services/wrapper/payment-type-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IBillingPatientFilter } from "@shared/models/interfaces/filters/IBilling";
import { catchError, EMPTY, finalize, map, Observable, of, startWith, Subject, switchMap, tap, timer } from "rxjs";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";

@Component({
	selector: "app-patient-list",
	templateUrl: "./patient-list.component.html",
	styleUrls: ["./patient-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "billing" }]
})
export class PatientListComponent extends BaseComponent implements OnInit {
	triggerObs = false;
	filterConfig: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	columns: any[];
	isFilterEmpty: boolean;
	isLoading: boolean;
	totalItems: number = 0;
	billingPatientData: OPDBillingPatientViewModel[];
	filterDateRangeFormControl = new FormControl();
	billStatus: BillingOpdListTypeEnum = BillingOpdListTypeEnum.ONGOING;
	listingTile: ListingTileEnum;
	filtersComboList: IFiltersComboConfig[];
	facilityResourceType: number;
	organizationId: string;

	paymentType: AutoCompleteOption<IPaymentTypes>[];
	paymetTypeName: string;
	payerPlans: any;
	planNames: any;
	billingCodeData: any;

	private _triggerSearch$: Subject<void> = new Subject();

	pageConfig: IBillingPatientFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	comboFilterConfig: ICommonFilters = {
		q: {
			filters: {
				parentMsoIdUlid: getCurrentInstitution()
			},
			selectedIdOnTop: []
		}
	};

	protected readonly OutstandingStatusEnum = OutstandingStatusEnum;

	constructor(
		private translocoService: TranslocoService,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private breadcrumpV2: BreadcrumbV2Helper,
		private activatedRoute: ActivatedRoute,
		private masterDataService: MasterDataService,
		private opdWrapperService: OpdWrapperService,
		private paymentWrapper: PaymentTypeWrapperService,
		private payerTypeWrapperService: PayerTypeWrapperService,
		private patientBillingWrapperService: CorpPatientBillingCodeWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private router: Router
	) {
		super();

		this.filterDateRangeFormControl.valueChanges
			.pipe(this.pickUntil())
			.subscribe((res: { begin: string; end: string }) => {
				delete this.pageConfig.date_from;
				delete this.pageConfig.date_to;
				if (!res) {
					this._triggerSearch$.next();
				}

				if (res?.begin && res?.end) {
					this.pageConfig.date_from = formatLocalDateTime(res?.begin, DAYJS_DATE_FORMAT_SLASH);
					this.pageConfig.date_to = formatLocalDateTime(res?.end, DAYJS_DATE_FORMAT_SLASH);
					this._triggerSearch$.next();
				}
			});
	}

	ngOnInit(): void {
		this.setDefaultPageV2(this.pageConfig);
		this.setFilterConfig();
		this.checkForPreviousFilters();
		this.setBreadcrumbV2();
		this.setTodayDate();
		this.setRouteData();
		this.getFacilityStationTypeEnum();
		this.getCompanyDetails();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.opdBillingPatientList();
		}, TABLE_LOAD_DELAY);
	}

	getFacilityStationTypeEnum() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.facilityResourceType = res.items.find(value => value.label === FacilityResourceTypesEnum.NURSE_STATION)
						?.idInt as number;
				},
				error: err => {
					console.log(err);
				}
			});
	}

	onPageReload() {
		this.triggerObs = !this.triggerObs;
	}

	handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data?.idUlid) {
						return;
					}
					this.organizationId = data?.idUlid;
				}
			});
	}

	handleIsFilterEmpty(data: boolean) {}

	protected handleComboFilters(filtersData: any) {
		console.log(filtersData);
		this.pageConfig.department = filtersData.department ?? undefined;
		this.pageConfig.station = filtersData.station ?? undefined;
		this.pageConfig.billing_code =
			(this.billingCodeData?.content?.filter((item: { id: any }) => item.id === filtersData.billingcode)[0]
				?.value as string) ?? undefined;
		this.pageConfig.payer_type = filtersData.payertype ?? undefined;
		this.pageConfig.plan_name =
			(this.planNames?.content?.filter((item: { id: any }) => item.id === filtersData.planName)[0]?.value as string) ??
			undefined;
		this.pageConfig.page_no = 1;

		this._triggerSearch$.next();
	}

	filtersComboList$: Observable<IFiltersComboConfig[]> = timer(0).pipe(switchMap(() => this.getComboFilter()));

	getComboFilter(): Observable<IFiltersComboConfig[]> {
		return this.opdWrapperService.getDepartmentForAutoComplete(this.comboFilterConfig).pipe(
			map(resDepartmentOptions => {
				const filterConfig = [
					{
						filterName$: this.translocoService.selectTranslate("department_station", {}, "billing"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: this.translocoService.selectTranslate("department_station", {}, "billing"),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "department",
											labelName$: this.translocoService.selectTranslate("department", {}, "billing"),
											isPaginatedData: false,
											isAsyncData: false,
											multiple: false,
											isSeacrchAble: true,
											options: resDepartmentOptions
										} as any as IFiltersComboAutoComplete<IDepartment>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "station",
											labelName$: this.translocoService.selectTranslate("station", {}, "billing"),
											isPaginatedData: true,
											isAsyncData: true,
											multiple: false,
											isDependent: true,
											dependentId: "department",
											isSearchable: false,
											showSelectionCount: true,
											dataObs$: (pageConfig: any, search: string) => {
												if (!pageConfig.department) {
													return EMPTY;
												}
												if (!pageConfig.q) {
													pageConfig.q = {};
												}
												pageConfig.q.filters = {
													departmentIdUlids: [pageConfig.department],
													hospital: getCurrentInstitution(),
													status: true,
													facilityResourceType: this.facilityResourceType
												};
												delete pageConfig.department;
												return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
											}
										} as any as IFiltersComboAutoComplete<any>
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					},
					{
						filterName$: this.translocoService.selectTranslate("billing_payer_type", {}, "billing"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: this.translocoService.selectTranslate("billing_code", {}, "billing"),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "billingcode",
											labelName$: this.translocoService.selectTranslate("billing_code", {}, "billing"),
											isPaginatedData: true,
											isAsyncData: true,
											multiple: false,
											isSeacrchAble: true,
											dataObs$: (pageConfig: any, search: string) => {
												const billingCodeData =
													this.patientBillingWrapperService.getatientBillingItemAutocomplete(pageConfig);
												billingCodeData.subscribe(res => {
													this.billingCodeData = res;
												});
												return billingCodeData;
											}
										} as any as IFiltersComboAutoComplete<ICorpPatientBillingCode>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "payertype",
											labelName$: this.translocoService.selectTranslate("payer_type", {}, "billing"),
											isPaginatedData: false,
											isAsyncData: true,
											multiple: false,
											isSearchable: false,
											showSelectionCount: true,
											dataObs$: (pageConfig: any, search: string) => {
												const data = this.paymentWrapper.getPaymentTypes(this.organizationId);
												data.subscribe(res => {
													this.paymentType = res;
												});
												return data;
											}
										} as any as IFiltersComboAutoComplete<any>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "payerPlans",
											labelName$: this.translocoService.selectTranslate("company_name", {}, "billing"),
											isPaginatedData: true,
											isAsyncData: true,
											multiple: false,
											isSeacrchAble: false,
											isDependent: true,
											dependentId: "payertype",
											showSelectionCount: true,
											dataObs$: (pageConfig, search) => {
												const data = this.paymentType.filter(item => item.id === pageConfig.payertype)[0];
												if (!this.checkPaymentTypeValidation(data)) {
													return of<AutoCompleteOption<any>[]>([]);
												} else {
													const planData = this.getPaymentPlans(data) as unknown as Observable<
														AutoCompleteOption<any>[]
													>;
													planData.subscribe(res => {
														this.payerPlans = res;
													});

													return planData;
												}
											}
										}
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "planName",
											labelName$: this.translocoService.selectTranslate("plan_name", {}, "billing"),
											isPaginatedData: true,
											isAsyncData: true,
											multiple: false,
											isSeacrchAble: false,
											isDependent: true,
											dependentId: "payerPlans",
											showSelectionCount: true,
											dataObs$: (pageConfig, search) => {
												pageConfig.payer_type = this.paymetTypeName;
												const payerPlan = this.payerPlans.content.filter(
													(item: { id: any }) => item.id === pageConfig.payerPlans
												)[0];
												pageConfig.company_id = payerPlan.data.goverment_id;
												delete pageConfig.payerPlans;
												const planNames = this.payerTypeWrapperService.getCompanyPlanApi(pageConfig);
												planNames.subscribe(res => {
													this.planNames = res;
												});
												return planNames;
											}
										}
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					}
				];

				return filterConfig;
			})
		);
	}

	getPaymentPlans(data: AutoCompleteOption<IPaymentTypes>) {
		const filters: ICommonFiltersV2 | any = {};
		if (data.value === PaymentTypeEnum.GOVERNMENT_MANAGEMENT) {
			filters.payer_type = PaymentTypeEnum.GOVERNMENT_MANAGEMENT;
			this.paymetTypeName = PayerTypeApi.GOVERNMENT_MANAGEMENT;
			return this.payerTypeWrapperService.getGovernmentForAutocomplete(filters);
		} else if (data.value === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT) {
			filters.payer_type = PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT;
			this.paymetTypeName = PayerTypeApi.CORPORATE_COMPANY_CONTRACT;
			return this.payerTypeWrapperService.getCompanyContractForAutocomplete(filters);
		} else {
			filters.payer_type = PaymentTypeEnum.INSURANCE;
			this.paymetTypeName = PayerTypeApi.INSURANCE_MANAGEMENT;
			return this.payerTypeWrapperService.getInsuranceForAutocomplete(filters);
		}
	}

	checkPaymentTypeValidation(data: AutoCompleteOption<IPaymentTypes>) {
		if (
			data.value !== PaymentTypeEnum.GOVERNMENT_MANAGEMENT &&
			data.value !== PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT &&
			data.value !== PaymentTypeEnum.INSURANCE
		) {
			return false;
		}
		return true;
	}

	setRouteData() {
		this.billStatus = this.activatedRoute.snapshot.data["listingType"];
		this.listingTile = this.activatedRoute.snapshot.data["listingTileEnum"];
		this.pageConfig.status = this.billStatus;
	}

	pageFilterReset(event: any): void {
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE
		};
		this.filterDateRangeFormControl = new FormControl(null);
	}

	opdBillingPatientList() {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading = true;
					this._cdr.markForCheck();
				}),
				switchMap(() =>
					this._bilingDataWrapperService.getAllPatientList(this.pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this.utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							} else {
								console.log(err);
							}

							return of({
								content: [],
								total_elements: 0
							});
						}),
						finalize(() => {
							this.isLoading = false;
							this._cdr.markForCheck();
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.billingPatientData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	setTodayDate() {
		this.filterDateRangeFormControl.setValue({
			begin: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT),
			end: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT)
		});
	}

	formatFilterParams(filterData: IFilterData): void {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	checkForPreviousFilters(): void {
		const filterData = hasFilterDataInSessionStorage(ListingTileEnum.APPOINTMENT_MANAGEMENT_SCHEDULED_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
		this._triggerSearch$.next();
	}

	setTableConfig() {
		this.columns = [
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "bill_status",
				show: true,
				width: "40px",
				class: (rowData: any, colDef: any): string => {
					return "!p-0 !h-[53px]";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "billing"),
				valueFieldPath: ["patient_id"],
				fieldId: "patientId",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("visit_date_time", {}, "billing"),
				valueFieldPath: ["start_date"],
				fieldId: "visitDate",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("vn_an", {}, "billing"),
				valueFieldPath: ["visit_no"],
				fieldId: "VNAN",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("profile_pic", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "profile_pic",
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "billing"),
				valueFieldPath: ["patient_name"],
				fieldId: "patientName",
				show: true,
				formatter: (rowData: OPDBillingPatientViewModel, colDef?: any) => {
					return getTranslatedText(this.translocoService, rowData.patient_name, rowData.patient_name_local);
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("citizen_passport", {}, "billing"),
				valueFieldPath: null,
				fieldId: "citizen_passport",
				show: false,
				hide: true,
				formatter: (rowData: any, colDef?: any) => {
					return `${rowData.citizen_id ? rowData.citizen_id : "-"} / ${rowData.passport ? rowData.passport : "-"}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("non_thai_id", {}, "billing"),
				valueFieldPath: ["non_thai_id"],
				fieldId: "non_thai_id",
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "billing"),
				valueFieldPath: ["department"],
				fieldId: "department",
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("station", {}, "billing"),
				valueFieldPath: ["station_name"],
				fieldId: "station",
				show: true,
				hide: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("doctor", {}, "billing"),
				valueFieldPath: ["doctor_name"],
				fieldId: "doctor",
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("billing_code", {}, "billing"),
				valueFieldPath: ["billing_code"],
				fieldId: "billing_code",
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("payer_type", {}, "billing"),
				valueFieldPath: null,
				fieldId: "payer_type",
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("plan_name", {}, "billing"),
				valueFieldPath: null,
				fieldId: "plan_name",
				show: true,
				hide: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("amount_baht", {}, "billing"),
				valueFieldPath: ["amount"],
				fieldId: "amount",
				show: true,
				hide: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "billing"),
				valueFieldPath: null,
				fieldId: "action",
				show: true,
				hide: false
			}
		];
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("opd_billing", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("billing", {}, "breadcrumb"),
					url: "/billing"
				},
				{
					label: this.translocoService.selectTranslate("opd_billing", {}, "breadcrumb"),
					url: "/billing/opd-billing"
				}
			]
		});
	}

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this.pageConfig, data);
		this._triggerSearch$.next();
	}

	viewRegistration(row: OPDBillingPatientViewModel) {
		this.router.navigate([`../${row.patientid_ulid}/view`], {
			relativeTo: this.activatedRoute,
			queryParams: {
				visitId: row.visitid_ulid,
				isViewMode: true
			}
		});
	}

	setFilterConfig() {
		this.filterConfig = [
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
							id: "vnNo",
							displayValue$: this.translocoService.selectTranslate("visit_no", {}, "billing"),
							value: "vnNo"
						},
						{
							id: "patientId",
							displayValue$: this.translocoService.selectTranslate("patient_id", {}, "billing"),
							value: "patientId"
						},
						{
							id: "employeeId",
							displayValue$: this.translocoService.selectTranslate("employee_id", {}, "billing"),
							value: "employeeId"
						},
						{
							id: "patientName",
							displayValue$: this.translocoService.selectTranslate("patient_name", {}, "billing"),
							value: "patientName"
						},
						{
							id: "doctor",
							displayValue$: this.translocoService.selectTranslate("doctor", {}, "billing"),
							value: "doctor"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	protected navigateToBillingData(patientUlid: string, visitUlid: string): void {
		if (this.billStatus === BillingOpdListTypeEnum.COMPLETED) {
			this.router.navigate([`../${patientUlid}/billing-data/payment`], {
				relativeTo: this.activatedRoute,
				queryParams: {
					visitUlid: visitUlid
				}
			});
		} else {
			this.router.navigate([`../${patientUlid}/billing-data/prepare-bill`], {
				relativeTo: this.activatedRoute,
				queryParams: {
					visitUlid: visitUlid
				}
			});
		}
	}
}
