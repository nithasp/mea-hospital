import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";

import { BaseComponent } from "@shared/components/base/base.component";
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
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";

import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { RadiologyItemViewComponent } from "../radiology-item-view/radiology-item-view.component";
import { RadiologyItemViewModel } from "@shared/models/view/corp-radiology-item.view";
import { RadiologyItemWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-item-wrapper.service";
import { RadiologyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-catlog-wrapper.service";
import { IRadiologyItemFilter } from "@shared/models/interfaces/filters/ICorpRadiologyItem";
import { RadiologyItemHistoryLogComponent } from "../radiology-item-history-log/radiology-item-history-log.component";
import { UploadedFilesListComponent } from "@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list.component";

import { formatDateTime } from "@shared/functions/date.functions";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, of } from "rxjs";
import { CatalogRadiologyStateService } from "@shared/services/local-services/state/catalog-radiology-state.service";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";

@Component({
	selector: "app-radiology-item-list",
	templateUrl: "./radiology-item-list.component.html",
	styleUrls: ["./radiology-item-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpRadiologyCatalog" }]
})
export class RadiologyItemListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("keywordTemplate") keywordTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	@ViewChild("radiologyItemHistoryLogComponent") radiologyItemHistoryLogComponent!: RadiologyItemHistoryLogComponent;
	@ViewChild("radiologyItemDetailViewComponent") radiologyItemDetailViewComponent: RadiologyItemViewComponent;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_RADIOLOGY_ITEM);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;
	//
	public radiologyItemListData: RadiologyItemViewModel[] = [];
	public columns: ITableColumn<RadiologyItemViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: IRadiologyItemFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public showActiveItems = new FormControl<boolean>(false);
	public modalityTypeFilterConfig: IBtnCheckboxFilterConfig;
	public resetBtnFilter = { value: false };

	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private radiologyItemWrapperService: RadiologyItemWrapperService,
    private catalogPricingStateService: CatalogPricingStateService,
		private radiologyCatalogService: RadiologyCatalogWrapperService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
    private catalogRadiologyStateService:CatalogRadiologyStateService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit() {
		this.setDefaultPageV2(this.pageConfig);
		this.initAutoCompleteAPI();
		this.checkPermissions();
		this.setBreadcrumbV2();
		this.catalogPricingStateService.clearState();

	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
			this.setTableConfig();
			this.loadRadiologyItemList();
		}, TABLE_LOAD_DELAY);
	}

	public initAutoCompleteAPI() {
		const payload: ICommonFiltersV2 = {};

		this.radiologyCatalogService.getAutoCompleteModalityType(payload).pipe(this.pickFirstOrUntil()).subscribe((specimens: any) => {
			this.modalityTypeFilterConfig = {
				buttonText$: this.translocoService.selectTranslate("modality_type", {}, "corpRadiologyCatalog"),
				items: specimens.content,
				showAvatarOnValue: false,
				label$: this.translocoService.selectTranslate("modality_type", {}, "corpRadiologyCatalog")
			};
		});
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORPORATE_MANAGMENT_RADIOLOGY_ITEM);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadRadiologyItemList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_RADIOLOGY_ITEM as string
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
							displayValue$: this.translocoService.selectTranslate("item_id", {}, "corpRadiologyCatalog"),
							value: "item_id"
						},
						{
							id: "item_name_english",
							displayValue$: this.translocoService.selectTranslate("item_name", {}, "corpRadiologyCatalog"),
							value: "item_name_english"
						},
						{
							id: "item_name_local",
							displayValue$: this.translocoService.selectTranslate("item_name_th", {}, "corpRadiologyCatalog"),
							value: "item_name_local"
						},
						{
							id: "modality_id",
							displayValue$: this.translocoService.selectTranslate("modality_type", {}, "corpRadiologyCatalog"),
							value: "modality_id"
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
		this.loadRadiologyItemList();
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		delete this.pageConfig.modality;
		delete this.pageConfig.is_active;
	}

	public modalityTypeFilterEmit(event: Array<number>) {
		if (event.length) {
			this.pageConfig.modality = event.toString();
		} else {
			delete this.pageConfig.modality;
		}
		this.loadRadiologyItemList();
	}

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadRadiologyItemList();
	}

	public formatKeywordData(row: RadiologyItemViewModel) {
		return formatChipset(row.search_keyword ?? []);
	}

	public loadRadiologyItemList() {
		this.isLoading = true;

		this.radiologyItemWrapperService
			.getRadiologyItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.radiologyItemListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onTableColumnChanges(data: any) {}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadRadiologyItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadRadiologyItemList();
	}

	public viewHistoryLog(radiologyID: number) {
		this.getRadiologyItemHistoryLogs(radiologyID);
		this.radiologyItemHistoryLogComponent.toggleDrawer();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				minWidth: 120,
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "25%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name_th", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["item_name_local"],
				fieldId: "item_name_local",
				width: "25%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("keyword", {}, "corpRadiologyCatalog"),
				valueFieldPath: null,
				fieldId: "keyword",
				width: "8%",
				cellTemplate: this.keywordTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("modality_type", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["modality_obj", "modality_name"],
				fieldId: "modality_type",
				width: "8%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("sub_category", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["sub_category"],
				fieldId: "sub_category",
				width: "10%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("income_type", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["income_type"],
				fieldId: "income_type",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "16%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpRadiologyCatalog"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			}
		];
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public getUploadedRecords = (filters: any, file_id: number) => {
		return this.radiologyItemWrapperService
			.getRadiologyItemUploadedRecords(filters, file_id)
			.pipe(this.pickFirstOrUntil());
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
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("keyword", {}, "corpRadiologyCatalog"),
				valueFieldPath: null,
				fieldId: "keyword",
				width: "8%",
				cellTemplate: this.keywordTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("modality_type", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["modality_obj", "modality_name"],
				fieldId: "modality_type",
				width: "15%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpRadiologyCatalog"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "10%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("remark_note", {}, "corpRadiologyCatalog"),
				valueFieldPath: null,
				fieldId: "remark",
				width: "13%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpRadiologyCatalog"),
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
						module_name: "radiology_item"
					},
					bulkUploadColumns: tableColumns,
					getRecords: this.getUploadedRecords,
					viewModalRef: this.radiologyItemDetailViewComponent
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this.loadRadiologyItemList();
			});
	}

	private getRadiologyItemHistoryLogs(labItemID: number) {
		this.radiologyItemWrapperService
			.getRadiologyItemHistoryLogs(labItemID)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const labItemHitoryLogs = this.formateRadiologyItemHistoryLogs(response.content);
					this.radiologyItemHistoryLogComponent.historyLogList = labItemHitoryLogs;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private formateRadiologyItemHistoryLogs(radiologyItemLogs: RadiologyItemViewModel[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [];
		radiologyItemLogs.forEach((element: RadiologyItemViewModel) => {
			lists.push({
				title: `${element.updated_at} by ${element.updated_by_name ?? "N?A"}`,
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

	public onViewActionClick(type: RadiologyItemViewModel) {
    this.radiologyItemDetailViewComponent.itemId = type.id;
    this.catalogRadiologyStateService.setCurrentRadiologyId(type.id);
		this.radiologyItemWrapperService
			.getRadiologyItemById(type.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.radiologyItemDetailViewComponent.viewModalData = { ...response };
					this.radiologyItemDetailViewComponent.showEdit = true;
					this.radiologyItemDetailViewComponent.showDelete = false;
					this.radiologyItemDetailViewComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public radiologyItemViewActionEvent(event: any) {
		this.radiologyItemDetailViewComponent.toggleDrawer();
		if (event.actionType == "history-log") {
			this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.onEditClicked(event.viewModalData.id);
		}
	}

	public onEditClicked(id: number) {
    this.catalogRadiologyStateService.setCurrentRadiologyId(id);
		this.router.navigateByUrl(`/corporate-management/radiology-catalog/radiology-item/edit/${id}`);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("radiology_item", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/radiology-catalog"
				},
				{
					label: this.translocoService.selectTranslate("radiology_catalog", {}, "breadcrumb"),
					url: "/corporate-management/radiology-catalog"
				},
				{
					label: this.translocoService.selectTranslate("radiology_item", {}, "breadcrumb"),
					url: "/corporate-management/radiology-catalog/radiology-item"
				}
			]
		});
	}
}
