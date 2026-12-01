import { finalize, of } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UploadedFilesListComponent } from "@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { SupplyItemViewComponent } from "../supply-item-view/supply-item-view.component";
import { SupplyItemHistoryLogComponent } from "../supply-item-history-log/supply-item-history-log.component";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { CorpSupplyItemViewModel } from "@shared/models/view/corp-supply-item.view";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { CatalogSupplyStateService } from "@shared/services/local-services/state/catalog-supply-state.service";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";

@Component({
	selector: "app-supply-item-list",
	templateUrl: "./supply-item-list.component.html",
	styleUrls: ["./supply-item-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" }]
})
export class SupplyItemListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("keywordTemplate") keywordTemplate!: TemplateRef<any>;

	@ViewChild("supplyItemViewComponent") supplyItemViewComponent: SupplyItemViewComponent;
	@ViewChild("historyLogComponent") historyLogComponent!: SupplyItemHistoryLogComponent;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_SUPPLY_CATALOG);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;

	public totalItems: number = 0;
	public supplyItemList: CorpSupplyItemViewModel[] = [];
	public columns: ITableColumn<CorpSupplyItemViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public showIsActive = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };
  

	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
    private catalogSupplyStateService: CatalogSupplyStateService,
    private catalogPricingStateService: CatalogPricingStateService,
		private authenticationService: AuthenticationService,
		private changeDetectorRef: ChangeDetectorRef,
		private matDialog: MatDialog,
		private supplyItemWrapperService: CorpSupplyItemWrapperService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private breadcrumpV2: BreadcrumbV2Helper
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit() {
		this.setDefaultPageV2(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
    this.catalogPricingStateService.clearState();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadSupplyItemList();
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORPORATE_MANAGMENT_SERVICE_CATALOG);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadSupplyItemList();
		}
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		delete this.pageConfig.is_active;
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_SUPPLY_CATALOG as string
		);
	}

	public setFilterConfig() {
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
							id: "item_id",
							displayValue$: this.translocoService.selectTranslate("item_id", {}, "corpSupplyCatalog"),
							value: "item_id"
						},
						{
							id: "item_name_english",
							displayValue$: this.translocoService.selectTranslate("item_name", {}, "corpSupplyCatalog"),
							value: "item_name_english"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadSupplyItemList();
	}

	public loadSupplyItemList() {
		this.isLoading = true;

		this.supplyItemWrapperService
			.getAllSupplyItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response.total_elements ?? 0;
					this.supplyItemList = response.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public openSupplyItemCreate(isEditMode: boolean, id: number | null = null) {
		if (isEditMode) {
			this.router.navigate([`/corporate-management/supply-catalog/supply-item/edit/${id}`]);
      this.catalogSupplyStateService.setSupplyGetLoaded(false);
		} else {
			this.router.navigate(["/corporate-management/supply-catalog/supply-item/create"]);
		}
	}

	public onViewActionClick(row: CorpSupplyItemViewModel) {
    this.supplyItemViewComponent.itemId = row.id;
		this.supplyItemWrapperService
			.getSupplyItemById(row.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.supplyItemViewComponent.viewModalData = { ...response };
          
				}
			});
		this.supplyItemViewComponent.toggleDrawer();
	}

	public viewActionEvent(event: { actionType: string; viewModalData: CorpSupplyItemViewModel }) {
		if (event.actionType == "history-log") {
			this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.openSupplyItemCreate(true, event.viewModalData.id);
		}
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadSupplyItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadSupplyItemList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "corpSupplyCatalog"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "corpSupplyCatalog"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "45%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpSupplyCatalog"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				width: "15%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpSupplyCatalog"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "15%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpSupplyCatalog"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	public isShowActiveList() {
		if (this.showIsActive.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadSupplyItemList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public getUploadedRecords = (filters: any, file_id: number) => {
		return this.supplyItemWrapperService.getSupplyItemUploadedRecords(filters, file_id).pipe(this.pickFirstOrUntil());
	};

	public openBulkUpload() {
		const tableColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "rowIndex",
				width: "3%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "corpSupplyCatalog"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "corpSupplyCatalog"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpSupplyCatalog"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("remark_note", {}, "corpSupplyCatalog"),
				valueFieldPath: null,
				fieldId: "remark",
				width: "13%"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "remove",
				width: "4%",
				static: true,
				class: "align-middle !text-center"
			}
		];

		this.matDialog
			.open(UploadedFilesListComponent, {
				autoFocus: false,
				width: "80%",
				height: "90%",
				maxHeight: "100vh",
				panelClass: "upload-files-list",
				data: {
					params: {
						module_name: "supply_catalog"
					},
					bulkUploadColumns: tableColumns,
					getRecords: this.getUploadedRecords,
					viewModalRef: this.supplyItemViewComponent
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this.loadSupplyItemList();
			});
	}

	public viewHistoryLog(id: number) {
		// this.getHistoryLogs(id);
		// this.historyLogComponent.toggleDrawer();
	}

	private formatListHistoryLogs(listLogs: CorpSupplyItemViewModel[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [] as any;
		listLogs.forEach((element: CorpSupplyItemViewModel) => {
			lists.push({
				title: `${element.updated_at} by ${element.updated_by_name}`,
				columns: [
					{
						name: "",
						value: element
					}
				],
				panelExpanded: false
			});
		});
		return lists;
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("supply_item", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/supply-catalog"
				},
				{
					label: this.translocoService.selectTranslate("supply_catalog", {}, "breadcrumb"),
					url: "/corporate-management/supply-catalog"
				},
				{
					label: this.translocoService.selectTranslate("supply_item", {}, "breadcrumb"),
					url: "/corporate-management/supply-catalog/supply-item"
				}
			]
		});
	}
}
