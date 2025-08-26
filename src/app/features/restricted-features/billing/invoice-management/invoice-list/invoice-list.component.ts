import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	signal,
	WritableSignal
} from "@angular/core";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { InvoiceListHelper } from "./invoice-list.helper";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	DEBOUNCE_TIME,
	DEFAULT_DIALOG_WIDTH,
	DEFAULT_PAGE_SIZE,
	MODAL_WIDTH_MD,
	MODAL_WIDTH_SM,
	PAGE_SIZE_SM,
	TABLE_LOAD_DELAY
} from "@shared/constants/utility";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import {
	debounceTime,
	distinctUntilChanged,
	filter,
	finalize,
	forkJoin,
	merge,
	Observable,
	of,
	shareReplay,
	startWith,
	Subject,
	switchMap,
	tap
} from "rxjs";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { BillingInvoiceManagementWrapperService } from "@shared/services/local-services/wrapper/billing-invoice-management-wrapper.service";
import { IBillingInvoiceManagementFilter } from "@shared/models/interfaces/filters/IBillingInvoiceManagementFilter";
import {
	formatLocalDateTime,
	getCurrentDateTime,
	getCurrentLocalDateTime,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { BillingInvoiceManagementListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { ActivatedRoute, RouterModule } from "@angular/router";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { FormControl } from "@angular/forms";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { Sort } from "@angular/material/sort";
import { PageEvent } from "@angular/material/paginator";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { MatDialog } from "@angular/material/dialog";
import { ConfirmPaymentDialogComponent } from "../confirm-payment-dialog/confirm-payment-dialog.component";
import { BillingInvoiceManagementConfirmPaymentPayload } from "@shared/models/payload/billing-invoice-management-confirm-payment.payload";
import { ReceiptStatusEnum } from "@shared/enums/receipt-status.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { IConfirmPaymentDialogInput } from "../confirm-payment-dialog/confirm-payment-dialog-input";
import { BillingInvoiceManagementViewModel } from "@shared/models/view/billing-invoice-management.view";
import { ConfirmBadDebtDialogComponent } from "../confirm-bad-debt-dialog/confirm-bad-debt-dialog.component";
import {
	LanguagePrintModelComponent,
	LanguagePrintModelComponentInput
} from "@shared/components/feature/language-print-model/language-print-model.component";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { toObservable } from "@angular/core/rxjs-interop";
import { ICustomReceiptFormDialogInput } from "../custom-receipt-form-dialog/custom-receipt-form-dialog-input";
import { CustomReceiptFormDialogComponent } from "../custom-receipt-form-dialog/custom-receipt-form-dialog.component";

@Component({
	selector: "app-invoice-list",
	templateUrl: "./invoice-list.component.html",
	styleUrls: ["./invoice-list.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ErrorHandlerComponent,
		GenericTableModule,
		ErrorHandlerComponent,
		PageFiltersCompactComponent,
		CardComponent,
		InputDateRangeComponent,
		ButtonComponent,
		IconComponent,
		SelectComponent,
		PricePipe,
		TabLinksModule,
		NotePopoverComponent,
		RouterModule
	],
	providers: [InvoiceListHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class InvoiceListComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected filterConfig: WritableSignal<Array<IFilterConfig>> = signal([]);
	protected columns: WritableSignal<Array<ITableColumn<BillingInvoiceManagementViewModel>>> = signal([]);
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected totalItems: WritableSignal<number> = signal(0);
	protected invoiceList: WritableSignal<BillingInvoiceManagementViewModel[]> = signal([]);
	protected invoiceStatus: BillingInvoiceManagementListTypeEnum = BillingInvoiceManagementListTypeEnum.PENDING;
	protected isFilterEmpty: WritableSignal<boolean> = signal(false);
	protected pageFiltersCompactResetFlag: WritableSignal<boolean> = signal(false);
	protected companyResetFlag: WritableSignal<boolean> = signal(false);
	protected companyPlanResetFlag: WritableSignal<boolean> = signal(false);
	protected sessionFilterData: WritableSignal<IFilterData | null> = signal(null);
	protected filterDateRangeFormControl = new FormControl({
		begin: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT),
		end: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT)
	});
	protected companyControl = new FormControl<number[]>([]);
	protected companyPlanControl = new FormControl<number[]>([]);
	protected companyNameFromApi = (filters: ICommonFiltersV2 | any) => {
		return this._payerTypeWrapperService.getCompanyName(filters).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected companyPlanApi = (filters: ICommonFiltersV2 | any) => {
		filters.search_in = "plan_code,plan_name";

		return this._payerTypeWrapperService.getPayorPlansApi(filters).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected companyNameFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: PAGE_SIZE_SM
	};
	protected listingTile: WritableSignal<ListingTileEnum> = signal(
		ListingTileEnum.BILLING_INVOICE_MANAGEMENT_PENDING_LIST
	);
	protected activeTab: WritableSignal<TAB> = signal(TAB.COMPANY_INVOICE);
	protected activeTab$: Observable<TAB> = toObservable(this.activeTab);
	protected receiptStatusEnum: AutoCompleteOption<any>[];

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.BILLING_INVOICE_MANAGEMENT_LIST
	);
	protected readonly BillingInvoiceManagementListTypeEnum = BillingInvoiceManagementListTypeEnum;
	protected readonly todayDate = getCurrentDateTime();
	protected readonly listingTabList: Array<{ key: TAB; label: string; icon: string }> = [
		{
			key: TAB.COMPANY_INVOICE,
			label: "company_invoice",
			icon: ""
		},
		{
			key: TAB.ORGANIZATION,
			label: "organization",
			icon: ""
		}
	];
	protected readonly TAB = TAB;
	protected readonly ReceiptStatusEnum = ReceiptStatusEnum;

	private _triggerSearch$: Subject<void> = new Subject();
	private _pageConfig: IBillingInvoiceManagementFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	constructor(
		private _cdr: ChangeDetectorRef,
		private _activatedRoute: ActivatedRoute,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private _breadcrumpV2: BreadcrumbV2Helper,
		private _invoiceListHelper: InvoiceListHelper,
		private _billingInvoiceManagementWrapperService: BillingInvoiceManagementWrapperService,
		private _payerTypeWrapperService: PayerTypeWrapperService,
		private _matDialog: MatDialog,
		private _sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPageV2(this._pageConfig);
		this._setFilterConfig();
		this._setBreadcrumbV2();
		this._setRouteData();
		this._checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this._setTableConfig();
			this._subscribeInvoiceList();
			this._subscribeDateFilter();
			this._subscribeCompanyFilter();
			this._subscribeCompanyPlanFilter();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	protected handleClickTab(key: TAB): void {
		this.activeTab.set(key);
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this._pageConfig, data);
		this._triggerSearch$.next();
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
		// this._companySelect.resetState();
	}

	protected confirmPayment(data: BillingInvoiceManagementViewModel): void {
		this._matDialog
			.open<ConfirmPaymentDialogComponent, IConfirmPaymentDialogInput, number | undefined>(
				ConfirmPaymentDialogComponent,
				{
					autoFocus: false,
					width: DEFAULT_DIALOG_WIDTH,
					data: {
						invoiceNumber: data.invoice_number,
						invoiceAmount: data.invoice_amount
					}
				}
			)
			.afterClosed()
			.pipe(
				filter(Boolean),
				switchMap(res => {
					if (this.activeTab() === TAB.ORGANIZATION) {
            return of(true)
					}

					const receiptStatus = this.receiptStatusEnum.find(element => element.value === ReceiptStatusEnum.RECEIPT)?.id;
					const payload: BillingInvoiceManagementConfirmPaymentPayload =
						new BillingInvoiceManagementConfirmPaymentPayload("", res, receiptStatus);
					return this._billingInvoiceManagementWrapperService.confirmPayment(data.invoice_id!, payload);
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: res => {
					if (this.activeTab() === TAB.COMPANY_INVOICE) {
						const message = this._translocoService.translate(
							"company_invoice_has_been_updated_successfully",
							{},
							"billing"
						);
						this._utilityService.showSnackBarCloseLabel(message);
						this.printReceipt(data.invoice_id);
						this._triggerSearch$.next();
					} else {
						this._openMedicalInvoiceFormDialog();
					}
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	protected confirmBadDebt(data: BillingInvoiceManagementViewModel): void {
		this._matDialog
			.open<ConfirmBadDebtDialogComponent, void, string | undefined>(ConfirmBadDebtDialogComponent, {
				autoFocus: false,
				width: DEFAULT_DIALOG_WIDTH
			})
			.afterClosed()
			.pipe(
				filter(Boolean),
				switchMap(res => {
					const receiptStatus = this.receiptStatusEnum.find(
						element => element.value === ReceiptStatusEnum.BAD_DEBT
					)?.id;
					const payload: BillingInvoiceManagementConfirmPaymentPayload =
						new BillingInvoiceManagementConfirmPaymentPayload(res, undefined as any, receiptStatus);
					return this._billingInvoiceManagementWrapperService.confirmPayment(data.invoice_id!, payload);
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: res => {
					const message = this._translocoService.translate(
						"company_invoice_has_been_updated_successfully",
						{},
						"billing"
					);
					this._utilityService.showSnackBarCloseLabel(message);
					this._triggerSearch$.next();
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	protected printReceipt(id: number): void {
		const dialog = this._matDialog.open<LanguagePrintModelComponent, LanguagePrintModelComponentInput, void>(
			LanguagePrintModelComponent,
			{
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					title: this._translocoService.translate("receipt_print", {}, "billing"),
					fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => {
						return this.invoiceStatus === BillingInvoiceManagementListTypeEnum.PENDING
							? forkJoin([
									this._billingInvoiceManagementWrapperService.printReceipt(
										id,
										filters.languageName === LanguageValueEnum.THAI,
										"Original"
									),
									this._billingInvoiceManagementWrapperService.printReceipt(
										id,
										filters.languageName === LanguageValueEnum.THAI,
										"Copy"
									)
							  ])
							: this._billingInvoiceManagementWrapperService.printReceipt(
									id,
									filters.languageName === LanguageValueEnum.THAI,
									"Copy"
							  );
					},
					defaultLanguage: LanguageValueEnum.THAI,
					filters: {
						id: 0
					}
				}
			}
		);

		dialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {});
	}

	protected _openMedicalInvoiceFormDialog(): void {
		this._matDialog
			.open<CustomReceiptFormDialogComponent, ICustomReceiptFormDialogInput, boolean>(
				CustomReceiptFormDialogComponent,
				{
					autoFocus: false,
					width: MODAL_WIDTH_MD,
					data: {
						id: null,
						isViewMode: false
					}
				}
			)
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe({
				next: res => {
					this._triggerSearch$.next();
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private _setTableConfig() {
		this.columns.set(this._invoiceListHelper.getTableColumnHeaders(this.invoiceStatus, this.activeTab$));
	}

	private _subscribeInvoiceList(): void {
		merge(
			this._triggerSearch$,
			this.activeTab$.pipe(
				distinctUntilChanged(),
				tap(() => {
					this.pageFiltersCompactResetFlag.set(!this.pageFiltersCompactResetFlag());
					this.companyResetFlag.set(!this.companyResetFlag());
					this.companyPlanResetFlag.set(!this.companyPlanResetFlag());

					this.filterDateRangeFormControl.reset(
						{
							begin: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT),
							end: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT)
						},
						{
							emitEvent: false
						}
					);
				})
			)
		)
			.pipe(
				debounceTime(DEBOUNCE_TIME),
				tap(() => {
					this.isLoading.set(true);
				}),
				switchMap(() =>
					this._sharedWrapperService
						.getEnumType({
							enum_type: EnumTypesApiEnum.RECEIPT_STATUS
						})
						.pipe(shareReplay())
				),
				tap(res => {
					this.receiptStatusEnum = res;
				}),
				switchMap(() =>
					(this.activeTab() === TAB.COMPANY_INVOICE
						? this._billingInvoiceManagementWrapperService.getInvoiceList(this.invoiceStatus as any, this._pageConfig)
						: this._billingInvoiceManagementWrapperService.getCustomInvoiceList(
								this.invoiceStatus as any,
								this._pageConfig
						  )
					).pipe(
						this.pickFirstOrUntil(),
						finalize(() => {
							this.isLoading.set(false);
						})
					)
				),
				this.pickUntil()
			)
			.subscribe({
				next: response => {
					this.invoiceList.set(response.content ?? []);
					this.totalItems.set(response.total_elements ?? 0);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
	}

	private _setBreadcrumbV2(): void {
		this._breadcrumpV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("invoice_mng", {}, "billing"),
			items: [
				{
					label: this._translocoService.selectTranslate("billing", {}, "billing"),
					url: `/${MAIN_MENU_ROUTES.billing}`
				},
				{
					label: this._translocoService.selectTranslate("invoice_mng", {}, "billing"),
					url: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.invoiceManagement}`
				}
			]
		});
	}

	private _setRouteData(): void {
		this.invoiceStatus = this._activatedRoute.snapshot.data["listingType"];
		this.listingTile.set(this._activatedRoute.snapshot.data["listingTileEnum"]);
	}

	private _checkForPreviousFilters(): void {
		const filterData = hasFilterDataInSessionStorage(this.listingTile());
		if (filterData && filterData.data) {
			this.sessionFilterData.set(filterData.data);
			this.isFilterEmpty.set(filterData.isFilterEmpty);
		}
	}

	private _setFilterConfig(): void {
		this.filterConfig.set(this._invoiceListHelper.getPageFilterCompactConfig());
	}

	private _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		removeEmptyOrNullFromObject(this._pageConfig);
	}

	private _subscribeDateFilter(): void {
		this.filterDateRangeFormControl.valueChanges
			.pipe(startWith(this.filterDateRangeFormControl.value), this.pickUntil())
			.subscribe(res => {
				delete this._pageConfig.invoice_date;

				if (!res) {
					this._triggerSearch$.next();
				}

				this._pageConfig.page_no = 1;

				if (res?.begin && res?.end) {
					const dateFilter: IBillingInvoiceManagementFilter["invoice_date"] = {
						type: "range",
						date_from: formatLocalDateTime(res?.begin, DAYJS_DATE_FORMAT),
						date_to: formatLocalDateTime(res?.end, DAYJS_DATE_FORMAT)
					};
					this._pageConfig.invoice_date = dateFilter;
					this._triggerSearch$.next();
				}
			});
	}

	private _subscribeCompanyFilter(): void {
		this.companyControl.valueChanges.pipe(distinctUntilChanged(), this.pickUntil()).subscribe(res => {
			this._pageConfig = { ...this._pageConfig, company_id: [...(res ?? [])], plan_id: [] };

			if (!this._pageConfig.company_id?.length) {
				delete this._pageConfig.company_id;
			}

			delete this._pageConfig.plan_id;
			this.companyPlanResetFlag.set(!this.companyPlanResetFlag());
			this.companyPlanControl.reset();
			this._triggerSearch$.next();
		});
	}

	private _subscribeCompanyPlanFilter(): void {
		this.companyPlanControl.valueChanges.pipe(distinctUntilChanged(), this.pickUntil()).subscribe(res => {
			this._pageConfig = { ...this._pageConfig, plan_id: [...(res ?? [])] };

			if (!this._pageConfig.plan_id?.length) delete this._pageConfig.plan_id;

			this._triggerSearch$.next();
		});
	}
}

export enum TAB {
	COMPANY_INVOICE = "COMPANY_INVOICE",
	ORGANIZATION = "ORGANIZATION"
}
