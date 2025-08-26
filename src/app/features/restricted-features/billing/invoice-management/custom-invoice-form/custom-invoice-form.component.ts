import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	signal,
	ViewChild,
	WritableSignal
} from "@angular/core";
import { ActivatedRoute, RouterModule } from "@angular/router";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import {
	formatLocalDateTime,
	getCurrentLocalDateTime,
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { CustomInvoiceFormHelper } from "./custom-invoice-form-helper";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH, MODAL_WIDTH_MD, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { BillingInvoiceManagementWrapperService } from "@shared/services/local-services/wrapper/billing-invoice-management-wrapper.service";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { filter, finalize, Subject, switchMap, tap } from "rxjs";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { BillingInvoiceManagementListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { FormControl } from "@angular/forms";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { IBillingInvoiceManagementFilter } from "@shared/models/interfaces/filters/IBillingInvoiceManagementFilter";
import { BillingInvoiceManagementViewModel } from "@shared/models/view/billing-invoice-management.view";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { GenericTableComponent } from "@ui/tables/generic-table/generic-table.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { MatDialog } from "@angular/material/dialog";
import { MedicalInvoiceFormDialogComponent } from "./medical-invoice-form-dialog/medical-invoice-form-dialog.component";
import { IMedicalInvoiceFormDialogInput } from "./medical-invoice-form-dialog/medical-invoice-form-dialog-input";

@Component({
	selector: "app-custom-invoice-form",
	templateUrl: "./custom-invoice-form.component.html",
	styleUrls: ["./custom-invoice-form.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		RouterModule,
		TranslocoModule,
		ErrorHandlerComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		BlockInfoComponent,
		LoaderContentComponent,
		IsEmptyPipe,
		CardComponent,
		SelectComponent,
		InputDateRangeComponent,
		PageFiltersCompactComponent,
		PricePipe,
		FlagComponent
	],
	providers: [CustomInvoiceFormHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomInvoiceFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild(GenericTableComponent) private _genericTableComponent: GenericTableComponent;

	protected isLoading: WritableSignal<boolean> = signal(true);
	protected isInvoiceListLoading: WritableSignal<boolean> = signal(true);
	protected invoiceList: WritableSignal<BillingInvoiceManagementViewModel[]> = signal([]);
	protected columns: WritableSignal<Array<ITableColumn<any>>> = signal([]);
	protected filterConfig: WritableSignal<Array<IFilterConfig>> = signal([]);
	protected totalItems: WritableSignal<number> = signal(0);
	protected companyPlanResetFlag: WritableSignal<boolean> = signal(false);
	protected filterDateRangeFormControl = new FormControl({
		begin: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT),
		end: getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT)
	});
	protected companyControl = new FormControl<number[]>([]);
	protected companyPlanControl = new FormControl<number[]>([]);
	protected selectedInvoices: WritableSignal<BillingInvoiceManagementViewModel[]> = signal([]);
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
	protected rowSelectionFormatter: ITableRowSelectionFormatter = {
		disabled: (rowData: BillingInvoiceManagementViewModel) => {
			return this.selectedInvoices().length ? this.selectedInvoices().at(0)!.vn_an !== rowData.vn_an : false;
		}
	};

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CUSTOM_INVOICE_FORM);

	private _triggerSearch$: Subject<void> = new Subject();
	private _pageConfig: IBillingInvoiceManagementFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	private readonly _customInvoiceId: number | null;

	constructor(
		private _cdr: ChangeDetectorRef,
		private _utilityService: UtilityService,
		private _customInvoiceFormHelper: CustomInvoiceFormHelper,
		private _payerTypeWrapperService: PayerTypeWrapperService,
		private _billingInvoiceManagementWrapperService: BillingInvoiceManagementWrapperService,
		private _breadcrumpV2: BreadcrumbV2Helper,
		private _translocoService: TranslocoService,
		private _matDialog: MatDialog,
		activatedRoute: ActivatedRoute
	) {
		super();

		this._customInvoiceId = activatedRoute.snapshot.params["id"] ?? null;
	}

	ngOnInit() {
		this.setDefaultPageV2(this._pageConfig);
		this._setFilterConfig();
		this._setBreadcrumbV2();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this._setTableConfig();
			this._subscribeInvoiceList();
			this.applyFilters();

			if (this._customInvoiceId) {
				this._getDetail();
			} else {
				this.isLoading.set(false);
			}
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	protected onPageReload(): void {
		this._getDetail();
	}

	protected onRowSelectionChanged(data: BillingInvoiceManagementViewModel[]): void {
		if (data.length) {
			const filteredData = data.filter(element => element.vn_an !== data.at(0)!.vn_an);

			this._genericTableComponent.rowSelection.deselect(...filteredData);

			this.selectedInvoices.set(this._genericTableComponent.rowSelection.selected);
		} else {
			this.selectedInvoices.set([]);
		}
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected handleFilters(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	protected applyFilters(): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);

		this._pageConfig = {
			...this._pageConfig,
			company_id: this.companyControl.value ?? undefined,
			plan_id: this.companyPlanControl.value ?? undefined,
			invoice_date: this.filterDateRangeFormControl.value
				? {
						type: "range",
						date_from: formatLocalDateTime(this.filterDateRangeFormControl.value?.begin, DAYJS_DATE_FORMAT),
						date_to: formatLocalDateTime(this.filterDateRangeFormControl.value?.end, DAYJS_DATE_FORMAT)
				  }
				: undefined
		};

		this._triggerSearch$.next();
	}

	protected openMedicalInvoiceFormDialog(): void {
		this._matDialog
			.open<MedicalInvoiceFormDialogComponent, IMedicalInvoiceFormDialogInput, boolean>(
				MedicalInvoiceFormDialogComponent,
				{
					autoFocus: false,
					width: MODAL_WIDTH_MD,
					data: {
						isViewMode: false
					}
				}
			)
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe();
	}

	private _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
	}

	private _getDetail(): void {
		this.isLoading.set(true);

		this._billingInvoiceManagementWrapperService
			.getCustomInvoice(this._customInvoiceId!)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading.set(false);
				})
			)
			.subscribe({
				next: response => {},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
	}

	private _subscribeInvoiceList(): void {
		this._triggerSearch$
			.pipe(
				tap(() => {
					removeEmptyOrNullFromObject(this._pageConfig);
					this.isInvoiceListLoading.set(true);
				}),
				switchMap(() =>
					this._billingInvoiceManagementWrapperService
						.getCustomInvoiceList(BillingInvoiceManagementListTypeEnum.PENDING, this._pageConfig)
						.pipe(
							this.pickFirstOrUntil(),
							finalize(() => {
								this.isInvoiceListLoading.set(false);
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

	private _setTableConfig() {
		this.columns.set(this._customInvoiceFormHelper.getTableColumnHeaders());
	}

	private _setFilterConfig(): void {
		this.filterConfig.set(this._customInvoiceFormHelper.getPageFilterCompactConfig());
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
				},
				{
					label: this._translocoService.selectTranslate("create_a_new_custom_invoice", {}, "billing"),
					url: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.invoiceManagement}/custom-invoice/create`
				}
			]
		});
	}
}
