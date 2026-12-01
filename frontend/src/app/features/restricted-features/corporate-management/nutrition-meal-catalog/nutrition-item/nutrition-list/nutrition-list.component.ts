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
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import {
	formatChipset,
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject
} from "@shared/functions/utility.functions";
import {
	IBtnCheckboxFilterConfig,
	IBtnDateFilterConfig,
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { LabItemWrapperService } from "@shared/services/local-services/wrapper/corp-lab-item-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { ICorpLabItemFilter } from "@shared/models/interfaces/filters/ICorpLabItem";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { CorpLabItemViewModel } from "@shared/models/view/corp-lab-item.view";

import { formatDateTime, formatLocalDateTime } from "@shared/functions/date.functions";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, of } from "rxjs";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { UploadedFilesListComponent } from "@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list.component";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { FilterComboHelper } from "./nutrition-item-list-filter-combo.helper";
import { NutritionDetailViewComponent } from "../nutrition-detail-view/nutrition-detail-view.component";
import { NutritionItemWrapperService } from "@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service";
import { CorpNutritionItemViewModel } from "@shared/models/view/corp-nutrition-item.view";
import { INutritionItemFilter } from "@shared/models/interfaces/filters/INutritionItem";
import { CatalogNutritionStateService } from "@shared/services/local-services/state/catalog-nutrition-state-service"; 
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";


@Component({
  selector: 'app-nutrition-list',
  templateUrl: './nutrition-list.component.html',
  styleUrls: ['./nutrition-list.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class NutritionListComponent extends BaseComponent implements OnInit, AfterViewInit{
  @ViewChild("keywordTemplate") keywordTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("labClassSpecimenIDTemplate") labClassSpecimenIDTemplate!: TemplateRef<any>;

	@ViewChild("nutritionDetailViewComponent") nutritionDetailViewComponent: NutritionDetailViewComponent;
  
  public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_LAB_ITEM);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;
	public ItemListData: any[] = [];
	public columns: ITableColumn<CorpLabItemViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: INutritionItemFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public showActiveItems = new FormControl<boolean>(false);
	public specimenFilterConfig: IBtnCheckboxFilterConfig;
	public labClassFilterConfig: IBtnCheckboxFilterConfig;
	public startDateFilterConfig: IBtnDateFilterConfig;
	public resetBtnFilter = { value: false };

	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];

	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		// private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
    private catalogPricingStateService: CatalogPricingStateService,
		//private labItemWrapperService: LabItemWrapperService,
    private nutritionItemWrapperService: NutritionItemWrapperService,
		private labCatalogService: CropLabCatalogWrapperService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private filterComboHelper: FilterComboHelper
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
			this.loadNutritionItemList();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	public initAutoCompleteAPI() {
		const payload: ICommonFiltersV2 = {};

		this.labCatalogService.getAutoCompleteLabSpecimen(payload).pipe(this.pickFirstOrUntil()).subscribe((specimens: any) => {
			this.specimenFilterConfig = {
				buttonText$: this.translocoService.selectTranslate("filter", {}, "corpCatalogMaster"),
				items: specimens.content,
				showAvatarOnValue: true,
				label$: this.translocoService.selectTranslate("filter", {}, "corpCatalogMaster")
			};
		});

		this.labCatalogService.getAutoCompleteLabClass(payload).pipe(this.pickFirstOrUntil()).subscribe((labClass: any) => {
			this.labClassFilterConfig = {
				buttonText$: this.translocoService.selectTranslate("lab_class", {}, "corpCatalogMaster"),
				items: labClass.content,
				showAvatarOnValue: false,
				label$: this.translocoService.selectTranslate("lab_class", {}, "corpCatalogMaster")
			};
		});
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORPORATE_MANAGMENT_LAB_ITEM);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadNutritionItemList();
		}
	}

	public checkPermissions() {
		// this.hasWriteAccess = this.authenticationService.hasWriteAccess(
		// 	SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_LAB_ITEM as string
		// );
	}

	public setFilterConfig() {
		this.startDateFilterConfig = {
			buttonText$: this.translocoService.selectTranslate("start_date", {}, "corpCatalogMaster"),
			label$: this.translocoService.selectTranslate("start_date", {}, "corpCatalogMaster")
		};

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
							displayValue$: this.translocoService.selectTranslate("item_id", {}, "corpCatalogMaster"),
							value: "item_id"
						},
						{
							id: "item_name_english",
							displayValue$: this.translocoService.selectTranslate("nutrition_item_name", {}, "corpCatalogMaster"),
							value: "item_name_english"
						},
						{
							id: "search_keyword",
							displayValue$: this.translocoService.selectTranslate("keyword", {}, "corpCatalogMaster"),
							value: "search_keyword"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			// {
			// 	name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT2,
			// 	type: "autocomplete",
			// 	config: {
			// 		type: MasterDataEnum.GENDER,
			// 		placeholder$: this.translocoService.selectTranslate("", {}, "opd"),
			// 		headerText$: this.translocoService.selectTranslate("Sex", {}, "opd"),
			// 		multiple: true,
			// 		searchable: false,
			// 		isPaginatedData: false,
			// 		changeType: "submit"
			// 	} as IFilterAutoCompleteConfig
			// },
		];
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.filterComboHelper.dateTypeFilter,
			this.filterComboHelper.nutritionCategory,
			this.filterComboHelper.roomGrade,
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadNutritionItemList();
	}

	public pageFilterReset(filterData: any) {
		//this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		this.pageConfig = defaultKeys;
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadNutritionItemList();
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.startDate?.selectedItemId == "exactDate") {
			this.pageConfig.date_type = {
				type: "exact",
				date: filtersData.startDate?.selectedDate
					? formatLocalDateTime(filtersData.startDate?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.startDate?.selectedItemId == "dateRange") {
			this.pageConfig.date_type = {
				type: "range",
				date_from: filtersData.startDate?.selectedDateRange
					? formatLocalDateTime(filtersData.startDate?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.startDate?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.startDate?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.date_type;
		}

    if (filtersData.category) {
			this.pageConfig.category = filtersData.category;
		} else {
			delete this.pageConfig.category;
		}
    
    if (filtersData.sub_category) {
			this.pageConfig.sub_category = filtersData.sub_category;
		} else {
			delete this.pageConfig.sub_category;
		}
	}

	// public specimenFilterEmit(event: Array<number>) {
	// 	if (event.length) {
	// 		this.pageConfig.specimen = event.toString();
	// 	} else {
	// 		delete this.pageConfig.specimen;
	// 	}
	// 	this.loadLabItemList();
	// }

	// public labClassFilterEmit(event: Array<number>) {
	// 	if (event.length) {
	// 		this.pageConfig.lab_class = event.toString();
	// 	} else {
	// 		delete this.pageConfig.lab_class;
	// 	}
	// 	this.loadLabItemList();
	// }

	// public startDateFilterEmit(event: string | null) {
	// 	if (!!event) {
	// 		this.pageConfig.start_date = formatDateTime(event, "DD-MM-YYYY");
	// 	} else {
	// 		delete this.pageConfig.start_date;
	// 	}
	// 	this.loadLabItemList();
	// }

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadNutritionItemList();
	}

	public formatKeywordData(row: CorpLabItemViewModel) {
		return formatChipset(row.search_keyword ?? []);
	}

  public loadNutritionItemList() {
		this.isLoading = true;

		this.nutritionItemWrapperService
			.getNutritionItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.ItemListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onTableColumnChanges(data: any) {}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadNutritionItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadNutritionItemList();
	}

	public viewHistoryLog(labItemID: number) {
		this.getLabItemHistoryLogs(labItemID);
		//this.labItemHistoryLogComponent.toggleDrawer();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "corpCatalogMaster"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				minWidth: "10%",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("nutrition_item_name", {}, "corpCatalogMaster"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "18%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("nutrition_item_name_th", {}, "corpCatalogMaster"),
				valueFieldPath: ["item_name_local"],
				fieldId: "item_name_local",
				width: "18%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("keyword", {}, "corpCatalogMaster"),
				valueFieldPath: null,
				fieldId: "keyword",
				width: "18%",
				cellTemplate: this.keywordTemplate,
				show: true
			},
			// {
			// 	columnLabel: this.translocoService.selectTranslate("lab_class", {}, "corpCatalogMaster"),
			// 	valueFieldPath: ["lab_class", "lab_class_name"],
			// 	fieldId: "lab_class",
			// 	width: "21%",
			// 	sortable: true,
			// 	show: true
			// },
			// {
			// 	columnLabel: this.translocoService.selectTranslate("specimen", {}, "corpCatalogMaster"),
			// 	valueFieldPath: ["specimen", "specimen_detail"],
			// 	fieldId: "specimen",
			// 	width: "21%",
			// 	sortable: true,
			// 	show: true
			// },
			// {
			// 	columnLabel: this.translocoService.selectTranslate("income_type", {}, "corpCatalogMaster"),
			// 	valueFieldPath: ["income_type", "name"],
			// 	fieldId: "income_type",
			// 	width: "10%",
			// 	sortable: true,
			// 	show: false,
			// 	hide: true
			// },

      {
				columnLabel: this.translocoService.selectTranslate("nutrition_category", {}, "corpCatalogMaster"),
				valueFieldPath: ["category", "category_name"],
				fieldId: "category",
				width: "18%",
				show: true,
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpCatalogMaster"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpCatalogMaster"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "8%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpCatalogMaster"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.actionTemplate,
				class: "align-middle",
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			}
		] as ITableColumn<CorpLabItemViewModel>[];
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public getUploadedRecords = (filters: any, file_id: number) => {
		//return this.labItemWrapperService.getLabItemUploadedRecords(filters, file_id).pipe(this.pickFirstOrUntil());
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
				columnLabel: this.translocoService.selectTranslate("lab_item_id", {}, "corpCatalogMaster"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("lab_item_name_en", {}, "corpCatalogMaster"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("keyword", {}, "corpCatalogMaster"),
				valueFieldPath: null,
				fieldId: "keyword",
				width: "8%",
				cellTemplate: this.keywordTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("lab_class_specimen_id", {}, "corpCatalogMaster"),
				valueFieldPath: null,
				fieldId: "lab_class_id",
				width: "23%",
				cellTemplate: this.labClassSpecimenIDTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpCatalogMaster"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpCatalogMaster"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "8%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("remark_note", {}, "corpCatalogMaster"),
				valueFieldPath: null,
				fieldId: "remark",
				width: "13%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpCatalogMaster"),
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
						module_name: "lab_item"
					},
					bulkUploadColumns: tableColumns,
					getRecords: this.getUploadedRecords,
					//viewModalRef: this.labDetailViewComponent
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this.loadNutritionItemList();
			});
	}

	private getLabItemHistoryLogs(nutritionItemID: number) {
		this.nutritionItemWrapperService
			.getNutritionItemHistoryLogs(nutritionItemID)
			.pipe(
				this.pickFirstOrUntil()
				//finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const labItemHitoryLogs = this.formateNutritionItemHistoryLogs(response.content);
					//this.labItemHistoryLogComponent.historyLogList = labItemHitoryLogs;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private formateNutritionItemHistoryLogs(labItemLogs: CorpNutritionItemViewModel[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [];
		labItemLogs.forEach((element: CorpNutritionItemViewModel) => {
			lists.push({
				title: `${element.updated_at} by ${element.updated_by_name ?? "N/A"}`,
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

	public onViewActionClick(type: any) {
    this.nutritionDetailViewComponent.itemId = type.id;
		this.nutritionItemWrapperService
			.getNutritionItemById(type.id)
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {					
					this.nutritionDetailViewComponent.viewModalData = response;
					this.nutritionDetailViewComponent.showEdit = true;
					this.nutritionDetailViewComponent.showDelete = false;
					this.nutritionDetailViewComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  public onEditClicked(id: number) {
    this.router.navigateByUrl(`/corporate-management/nutrition-meal-catalog/nutrition-item/edit/${id}`);
  }

	public nutritionItemViewActionEvent(event: { actionType: string; viewModalData: CorpNutritionItemViewModel }) {
		this.nutritionDetailViewComponent.toggleDrawer();
		if (event.actionType == "history-log") {
			//this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.onEditClicked(event.viewModalData.id);
		}
	}


	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("nutrition_meal_catalog", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/nutrition-catalog"
				},
				{
					label: this.translocoService.selectTranslate("nutrition_meal_catalog", {}, "breadcrumb"),
					url: "/corporate-management/nutrition-meal-catalog"
				},
				{
					label: this.translocoService.selectTranslate("nutrition_item", {}, "breadcrumb"),
					url: "/corporate-management/nutrition-meal-catalog/nutrition-item"
				}
			]
		});
	}
}
