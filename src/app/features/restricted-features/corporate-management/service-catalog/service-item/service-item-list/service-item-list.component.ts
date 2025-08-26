import { finalize, of } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { UploadedFilesListComponent } from "@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import {
	formatChipset,
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject
} from "@shared/functions/utility.functions";
import {
	IBtnCheckboxFilterConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ICorpServiceItemFilter } from "@shared/models/interfaces/filters/ICorpServiceItemFilters";
import { CorpServiceItemViewModel } from "@shared/models/view/corp-service-item.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CorpServiceItemWrapperService } from "@shared/services/local-services/wrapper/corp-service-item-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { ServiceItemHistoryLogComponent } from "../service-item-history-log/service-item-history-log.component";
import { ServiceItemViewComponent } from "../service-item-view/service-item-view.component";
import { CatalogRadiologyStateService } from "@shared/services/local-services/state/catalog-radiology-state.service";
import { CatalogServicesStateService } from "@shared/services/local-services/state/catalog-services-state.service";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";

@Component({
	selector: "app-service-item-list",
	templateUrl: "./service-item-list.component.html",
	styleUrls: ["./service-item-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpServiceCatalog" }]
})
export class ServiceItemListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("keywordTemplate") keywordTemplate!: TemplateRef<any>;
	@ViewChild("historyLogComponent") historyLogComponent!: ServiceItemHistoryLogComponent;
	@ViewChild("serviceItemViewComponent") serviceItemViewComponent: ServiceItemViewComponent;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_SERVICE_CATALOG);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;

	public totalItems: number = 0;
	public serviceItemList: CorpServiceItemViewModel[] = [];
	public columns: ITableColumn<CorpServiceItemViewModel>[] = [];
	public specimenFilterConfig: IBtnCheckboxFilterConfig;
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: ICorpServiceItemFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public showIsActive = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };

	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private matDialog: MatDialog,
		private serviceItemWrapperService: CorpServiceItemWrapperService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private catalogPricingStateService: CatalogPricingStateService,
    private catalogServicesStateService:CatalogServicesStateService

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
			this.loadServiceItemList();
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORPORATE_MANAGMENT_SERVICE_CATALOG);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadServiceItemList();
		}
	}

	public formatValueByChipSet(value: [] | string = []) {
		return formatChipset(value);
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		delete this.pageConfig.is_active;
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_SERVICE_CATALOG as string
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
							displayValue$: this.translocoService.selectTranslate("item_id", {}, "corpServiceCatalog"),
							value: "item_id"
						},
						{
							id: "item_name_english",
							displayValue$: this.translocoService.selectTranslate("item_name", {}, "corpServiceCatalog"),
							value: "item_name_english"
						},
						{
							id: "search_keyword",
							displayValue$: this.translocoService.selectTranslate("keyword", {}, "corpServiceCatalog"),
							value: "search_keyword"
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
		this.loadServiceItemList();
	}

	public loadServiceItemList() {
		this.isLoading = true;

		this.serviceItemWrapperService
			.getAllServiceItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.serviceItemList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public openServiceItemCreate(isEditMode: boolean, id: number | null = null) {
		if (isEditMode && id) {
      console.log(id)
      this.catalogServicesStateService.setCurrentServiceId(id)
			this.router.navigate([`/corporate-management/service-catalog/service-item/edit/${id}`]);
		} else {
			this.router.navigate(["/corporate-management/service-catalog/service-item/create"]);
		}


	}

	public onViewActionClick(row: CorpServiceItemViewModel) {
    this.serviceItemViewComponent.itemId = row.id;
    this.catalogServicesStateService.setCurrentServiceId(row.id);
		this.serviceItemWrapperService
			.getServiceItemById(row.id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.serviceItemViewComponent.viewModalData = { ...response };
					this.serviceItemViewComponent.showEdit = true;
					this.serviceItemViewComponent.showDelete = false;
					this.serviceItemViewComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public serviceItemViewActionEvent(event: { actionType: string; viewModalData: CorpServiceItemViewModel }) {
		if (event.actionType == "history-log") {
			this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.openServiceItemCreate(true, event.viewModalData.id);
		}
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadServiceItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadServiceItemList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "corpServiceCatalog"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "corpServiceCatalog"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "15%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name_th", {}, "corpServiceCatalog"),
				valueFieldPath: ["item_name_local"],
				fieldId: "item_name_local",
				width: "18%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("keyword", {}, "corpServiceCatalog"),
				valueFieldPath: ["search_keyword"],
				fieldId: "search_keyword",
				cellTemplate: this.keywordTemplate,
				width: "18%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpServiceCatalog"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				width: "10%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpServiceCatalog"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "12%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpServiceCatalog"),
				valueFieldPath: null,
				fieldId: "action",
				width: "15%",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle"
			}
		];
	}

	public isShowActiveList() {
		if (this.showIsActive.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadServiceItemList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public getUploadedRecords = (filters: any, file_id: number) => {
		return this.serviceItemWrapperService.getServiceItemUploadedRecords(filters, file_id).pipe(this.pickFirstOrUntil());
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
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "corpServiceCatalog"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "corpServiceCatalog"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name_th", {}, "corpServiceCatalog"),
				valueFieldPath: ["item_name_local"],
				fieldId: "item_name_local",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("remark_note", {}, "corpServiceCatalog"),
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
						module_name: "service_catalog"
					},
					bulkUploadColumns: tableColumns,
					getRecords: this.getUploadedRecords,
					viewModalRef: this.serviceItemViewComponent
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this.loadServiceItemList();
			});
	}

	public viewHistoryLog(id: number) {
		this.getHistoryLogs(id);
		this.historyLogComponent.toggleDrawer();
	}

	private getHistoryLogs(id: number) {
		// const hitoryMap = this.formatListHistoryLogs(response.content);
		// this.historyLogComponent.historyLogList = hitoryMap;
	}

	private formatListHistoryLogs(listLogs: CorpServiceItemViewModel[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [] as any;
		listLogs.forEach((element: CorpServiceItemViewModel) => {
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
			headerTitle: this.translocoService.selectTranslate("service_item", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/service-catalog"
				},
				{
					label: this.translocoService.selectTranslate("service_catalog", {}, "breadcrumb"),
					url: "/corporate-management/service-catalog"
				},
				{
					label: this.translocoService.selectTranslate("service_item", {}, "breadcrumb"),
					url: "/corporate-management/service-catalog/service-item"
				}
			]
		});
	}
}
