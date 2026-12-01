import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	signal,
	WritableSignal
} from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BillingIpdListTypeEnum, BillingOpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import {
	formatLocalDateTime,
	getCurrentDateTime,
	getCurrentLocalDateTime,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { OPDBillingPatientViewModel } from "@shared/models/view/opd-billing.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { catchError, finalize, Observable, of, startWith, Subject, switchMap, tap, timer } from "rxjs";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { PatientListHelper } from "./patient-list.helper";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { IpdBillingPatientViewModel } from "@shared/models/view/ipd-billing-patient.view";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { FormControl } from "@angular/forms";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";
import { IIpdBillingPatientFilter } from "@shared/models/interfaces/filters/IIpdBillingPatientFilter";

@Component({
	selector: "app-patient-list",
	templateUrl: "./patient-list.component.html",
	styleUrls: ["./patient-list.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientListComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected filterConfig: Array<IFilterConfig> = [];
	protected sessionFilterData: IFilterData;
	protected columns: WritableSignal<Array<ITableColumn<IpdBillingPatientViewModel>>> = signal([]);
	protected isFilterEmpty: WritableSignal<boolean> = signal(false);
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected totalItems: WritableSignal<number> = signal(0);
	protected billingPatientData: WritableSignal<IpdBillingPatientViewModel[]> = signal([]);
	protected filtersComboList$: Observable<IFiltersComboConfig[]> = timer(0).pipe(
		switchMap(() => this._patientListHelper.getComboFilter(this._cdr))
	);
	protected admitFilterDateRangeFormControl = new FormControl({
		begin: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT),
		end: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT)
	});
	protected dischargeFilterDateRangeFormControl = new FormControl({
		begin: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT),
		end: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT)
	});
	protected billStatus: BillingIpdListTypeEnum = BillingIpdListTypeEnum.ADMISSION;

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.IPD_BILLING_LIST);
	protected readonly BillingIpdListTypeEnum = BillingIpdListTypeEnum;
	protected readonly todayDate = getCurrentDateTime();

	private _triggerSearch$: Subject<void> = new Subject();
	private _listingTile: ListingTileEnum;
	private _pageConfig: IIpdBillingPatientFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	constructor(
		private _translocoService: TranslocoService,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _breadcrumpV2: BreadcrumbV2Helper,
		private _activatedRoute: ActivatedRoute,
		private _router: Router,
		private _patientListHelper: PatientListHelper
	) {
		super();

		this.admitFilterDateRangeFormControl.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			delete this._pageConfig.date_from;
			delete this._pageConfig.date_to;
			this._pageConfig.page_no = 1;

			if (!res) {
				this._triggerSearch$.next();
			}

			if (res?.begin && res?.end) {
				this._pageConfig.date_from = formatLocalDateTime(res?.begin, DAYJS_DATE_FORMAT_SLASH);
				this._pageConfig.date_to = formatLocalDateTime(res?.end, DAYJS_DATE_FORMAT_SLASH);
				this._triggerSearch$.next();
			}
		});

		this.dischargeFilterDateRangeFormControl.valueChanges.pipe(this.pickUntil()).subscribe(res => {
			delete this._pageConfig.discharge_date_from;
			delete this._pageConfig.discharge_date_to;
			this._pageConfig.page_no = 1;

			if (!res) {
				this._triggerSearch$.next();
			}

			if (res?.begin && res?.end) {
				this._pageConfig.discharge_date_from = formatLocalDateTime(res?.begin, DAYJS_DATE_FORMAT_SLASH);
				this._pageConfig.discharge_date_to = formatLocalDateTime(res?.end, DAYJS_DATE_FORMAT_SLASH);
				this._triggerSearch$.next();
			}
		});
	}

	ngOnInit(): void {
		this.setDefaultPageV2(this._pageConfig);
		this._setFilterConfig();
		this._checkForPreviousFilters();
		this.setBreadcrumbV2();
		this._setRouteData();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this._setTableConfig();
			this._subscribePatientList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	protected onPageReload(): void {
		this._triggerSearch$.next();
	}

	protected handleFilters(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	protected handleIsFilterEmpty(data: boolean): void {
		this.isFilterEmpty.set(data);
	}

	protected handleComboFilters(filtersData: {
		bed: number;
		billingCode: string;
		cashierUser: string;
		counterCashier: string;
		department: string;
		payerPlans: number;
		payerType: number;
		planName: string;
		room: number;
		station: string;
		ward: number;
	}): void {
		this._pageConfig.department_uuid = filtersData.department ?? undefined;
		this._pageConfig.station_uuid = filtersData.station ?? undefined;
		this._pageConfig.billing_code = filtersData.billingCode ?? undefined;
		this._pageConfig.payer_type_id = filtersData.payerType ?? undefined;
		this._pageConfig.plan_name = filtersData.planName ?? undefined;
		this._pageConfig.doctor_uuid = undefined;
		this._pageConfig.ward_id = filtersData.ward ?? undefined;
		this._pageConfig.room_id = filtersData.room ?? undefined;
		this._pageConfig.bed_id = filtersData.bed ?? undefined;
		this._pageConfig.page_no = 1;

		this._triggerSearch$.next();
	}

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected viewRegistration(row: OPDBillingPatientViewModel) {
		this._router.navigate([`../${row.patientid_ulid}/view`], {
			relativeTo: this._activatedRoute,
			queryParams: {
				visitId: row.visitid_ulid,
				isViewMode: true
			}
		});
	}

	protected navigateToBillingData(patientUlid: string, visitUlid: string, admissionId: string): void {
		if (this.billStatus === BillingIpdListTypeEnum.COMPLETED) {
			this._router.navigate([`../${patientUlid}/billing-data/payment`], {
				relativeTo: this._activatedRoute,
				queryParams: {
					visitUlid: visitUlid,
					admissionId
				}
			});
		} else {
			this._router.navigate([`../${patientUlid}/billing-data/prepare-bill`], {
				relativeTo: this._activatedRoute,
				queryParams: {
					visitUlid: visitUlid,
					admissionId
				}
			});
		}
	}

	private _setRouteData(): void {
		this.billStatus = this._activatedRoute.snapshot.data["listingType"];
		this._listingTile = this._activatedRoute.snapshot.data["listingTileEnum"];
		this._pageConfig.status = this.billStatus;
	}

	private _subscribePatientList(): void {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading.set(true);
				}),
				switchMap(() =>
					this._bilingDataWrapperService.getAllPatientList(this._pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							} else {
								console.log(err);
							}

							return of({
								content: [],
								total_elements: 0
							});
						}),
						finalize(() => {
							this.isLoading.set(false);
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.billingPatientData.set(response.content ?? []);
					this.totalItems.set(response.total_elements ?? 0);
				}
			});
	}

	private _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this._pageConfig);
	}

	private _checkForPreviousFilters(): void {
		const filterData = hasFilterDataInSessionStorage(this._listingTile);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty.set(filterData.isFilterEmpty);
		}
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	private _setTableConfig() {
		const isAdmissionTab = this.billStatus === BillingIpdListTypeEnum.ADMISSION;
		this.columns.set(this._patientListHelper.getTableColumnHeaders(isAdmissionTab));
	}

	private setBreadcrumbV2(): void {
		this._breadcrumpV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("ipd_billing", {}, "billing"),
			items: [
				{
					label: this._translocoService.selectTranslate("billing", {}, "billing"),
					url: `/${MAIN_MENU_ROUTES.billing}`
				},
				{
					label: this._translocoService.selectTranslate("ipd_billing", {}, "billing"),
					url: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}`
				}
			]
		});
	}

	private _setFilterConfig(): void {
		this.filterConfig = this._patientListHelper.getPageFilterCompactConfig();
	}
}
