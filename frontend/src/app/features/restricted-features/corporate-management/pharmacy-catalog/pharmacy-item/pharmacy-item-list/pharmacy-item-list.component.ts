import { finalize } from "rxjs";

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
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import {
	formatChipset,
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject
} from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { IPharmacyItemFilter } from "@shared/models/interfaces/filters/ICorpPharmacyItem ";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { PharmacyItemDuplicateFormComponent } from "../pharmacy-item-duplicate-form/pharmacy-item-duplicate-form.component";
import { PharmacyItemViewComponent } from "../pharmacy-item-view/pharmacy-item-view.component";

import { HelperSelectionService } from "./helper-selection.service";
import { FilterComboHelper } from "./pharmacy-item-list-filter-combo.helper";
import { GenericNameViewModel } from "@shared/models/view/genric-name.view";

@Component({
	selector: "app-pharmacy-item-list",
	templateUrl: "./pharmacy-item-list.component.html",
	styleUrls: ["./pharmacy-item-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class PharmacyItemListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("keywordTemplate") keywordTemplate!: TemplateRef<any>;
	@ViewChild("genericTemplate") genericTemplate!: TemplateRef<any>;
	@ViewChild("genericTHTemplate") genericTHTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("categorySubCategoryTemplate") categorySubCategoryTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	// @ViewChild("pharmacyItemHistoryLogComponent") pharmacyItemHistoryLogComponent!: PharmacyItemHistoryLogComponent;
	@ViewChild("pharmacyItemViewComponent") pharmacyItemViewComponent: PharmacyItemViewComponent;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_PHARMACY_ITEM);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;

	public pharmacyItemList: CorpPharmacyItemViewModel[] = [];
	public columns: ITableColumn<CorpPharmacyItemViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: IPharmacyItemFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public showActiveItems = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };

	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];

	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private pharmacyItemWrapperService: CorpPharmacyItemWrapperService,
		private pharmacyCatalogWrapperService: CorpPharmacyCatalogWrapperService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private filterComboHelper: FilterComboHelper,
		private helperSelectionService: HelperSelectionService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit() {
		this.setDefaultPageV2(this.pageConfig);
		this.checkPermissions();
		this.setBreadcrumbV2();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
			this.setComboFilterConfig();
			this.setTableConfig();
			this.loadPharmacyItemList();
		}, TABLE_LOAD_DELAY);
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORPORATE_MANAGEMENT_PHARMACY_ITEM);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadPharmacyItemList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_PHARMACY_ITEM as string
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
							displayValue$: this.translocoService.selectTranslate("drug_item_id", {}, "corpPharmacyCatalog"),
							value: "item_id"
						},
						{
							id: "item_name",
							displayValue$: this.translocoService.selectTranslate("drug_item_name", {}, "corpPharmacyCatalog"),
							value: "item_name"
						},
						{
							id: "generic_name",
							displayValue$: this.translocoService.selectTranslate("generic_name", {}, "corpPharmacyCatalog"),
							value: "generic_name"
						},
						{
							id: "search_keyword",
							displayValue$: this.translocoService.selectTranslate("keyword", {}, "corpPharmacyCatalog"),
							value: "search_keyword"
						},
						{
							id: "drug_category,drug_sub_category",
							displayValue$: this.translocoService.selectTranslate(
								"drug_category_sub_category",
								{},
								"corpPharmacyCatalog"
							),
							value: "drug_category"
						},
						{
							id: "drug_family",
							displayValue$: this.translocoService.selectTranslate("drug_family", {}, "corpPharmacyCatalog"),
							value: "drug_family"
						},
						{
							id: "drug_type",
							displayValue$: this.translocoService.selectTranslate("drug_type", {}, "corpPharmacyCatalog"),
							value: "drug_type"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.filterComboHelper.dateTypeFilter,
			this.filterComboHelper.checkboxFilter,
			this.filterComboHelper.strengthUnit,
			this.filterComboHelper.dispensingUnit,
			this.filterComboHelper.drugControl,
			this.filterComboHelper.medicalCondition,
			this.filterComboHelper.priceSlider,
			this.filterComboHelper.drungGroupFormulary,
			// TODO: Hide for future changes.
			this.filterComboHelper.drungGroupControl,
			this.filterComboHelper.drungGroupOthers
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadPharmacyItemList();
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		this.pageConfig = defaultKeys;
	}

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadPharmacyItemList();
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadPharmacyItemList();
	}

	public formatValueByChipSet(value: [] | string = []) {
		return formatChipset(value);
	}

	public formatGenericNameByChipSet(value: GenericNameViewModel[]) {
		return formatChipset(value.map(row => row.generic_name));
	}

	public loadPharmacyItemList() {
		this.isLoading = true;

		this.pharmacyItemWrapperService
			.getPharmacyItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.pharmacyItemList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onTableColumnChanges(data: any) {}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPharmacyItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPharmacyItemList();
	}

	public viewHistoryLog(pharmacyItemID: number) {
		this.getPharmacyItemHistoryLogs(pharmacyItemID);
		//this.pharmacyItemHistoryLogComponent.toggleDrawer();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("drug_item_id", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "10%",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("drug_item_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
				width: "12%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("drug_item_name_th", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["item_name_local"],
				fieldId: "item_name_local",
				width: "12%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("generic_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: null,
				fieldId: "generic_name",
				cellTemplate: this.genericTemplate,
				width: "8%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("generic_name_th", {}, "corpPharmacyCatalog"),
				valueFieldPath: null,
				fieldId: "generic_name_local",
				cellTemplate: this.genericTHTemplate,
				width: "8%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("trade_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["trade_name"],
				fieldId: "trade_name",
				width: "12%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("trade_name_th", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["trade_name_local"],
				fieldId: "trade_name_local",
				width: "12%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("strength_uint", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["strength_unit_obj", "unit_english"],
				fieldId: "strength_unit",
				width: "8%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("strength_uint_th", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["strength_unit_obj", "unit_local"],
				fieldId: "strength_unit_local",
				width: "8%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispensing_unit", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["max_dispensing_unit_obj", "unit_english"],
				fieldId: "dispensing_unit",
				width: "8%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispensing_unit_th", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["max_dispensing_unit_obj", "unit_local"],
				fieldId: "dispensing_unit_local",
				width: "8%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("dosage_form", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["dosage_form_obj", "form_name"],
				fieldId: "dosage_form",
				width: "10%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("dosage_form_th", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["dosage_form_obj", "form_name_local"],
				fieldId: "dosage_form_th",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("keyword", {}, "corpPharmacyCatalog"),
				valueFieldPath: null,
				fieldId: "keyword",
				width: "8%",
				cellTemplate: this.keywordTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("indication", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["indication"],
				fieldId: "indication",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("indication_th", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["indication_local"],
				fieldId: "indication_local",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("special_note", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["special_note"],
				fieldId: "special_note",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("special_note_th", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["special_note_local"],
				fieldId: "special_note_local",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("pharmaceutical_properties", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["pharmaceutical_properties"],
				fieldId: "pharmaceutical_properties",
				width: "170px",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("pharmaceutical_properties_th", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["pharmaceutical_properties_local"],
				fieldId: "pharmaceutical_properties_local",
				width: "170px",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("drug_category_sub_category", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["sub_category_obj", "category_name"],
				fieldId: "drug_category_sub_category",
				width: "200px",
				cellTemplate: this.categorySubCategoryTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("drug_family", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["drug_family_obj", "drug_family_name"],
				fieldId: "drug_family",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("drug_type", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["drug_type_obj", "drug_name"],
				fieldId: "drug_type",
				width: "10%",
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("formulary_system", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["formulary_system_obj", "name"],
				fieldId: "formulary_system",
				width: "10%",
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("drug_control_type", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["drug_control_type_obj", "type"],
				fieldId: "drug_control_type",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("income_type", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["income_type", "name"],
				fieldId: "income_type",
				width: "8%",
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("cost_price", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["item_name_local"],
				fieldId: "cost_price",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("standard_price", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["item_name_local"],
				fieldId: "standard_price",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_source", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["item_source"],
				fieldId: "item_source",
				width: "8%",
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
				width: "7%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpPharmacyCatalog"),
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
		if (filtersData.dosage_form) {
			const checkedIds = filtersData.dosage_form.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.dosage_form = checkedIds;
		}

		if (filtersData.strength_unit) {
			const checkedIds = filtersData.strength_unit.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.strength_unit = checkedIds;
		}

		if (filtersData.dispensing_unit) {
			const checkedIds = filtersData.dispensing_unit.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.dispensing_unit = checkedIds;
		}

		if (filtersData.permission_control) {
			this.pageConfig.permission_control = "Y";
		} else {
			delete this.pageConfig.permission_control;
		}

		if (filtersData.due) {
			this.pageConfig.due = "Y";
		} else {
			delete this.pageConfig.due;
		}

		if (filtersData.had) {
			this.pageConfig.had = "Y";
		} else {
			delete this.pageConfig.had;
		}

		if (filtersData.child) {
			this.pageConfig.child = "Y";
		} else {
			delete this.pageConfig.child;
		}

		if (filtersData.sex) {
			this.pageConfig.sex = "Y";
		} else {
			delete this.pageConfig.sex;
		}

		if (filtersData.pregnancy_and_lactation) {
			this.pageConfig.pregnancy_and_lactation = "Y";
		} else {
			delete this.pageConfig.pregnancy_and_lactation;
		}

		if (filtersData.g6pd) {
			this.pageConfig.g6pd = "Y";
		} else {
			delete this.pageConfig.g6pd;
		}

		if (filtersData.cost_price) {
			this.pageConfig.cost_price = {
				min_price: filtersData.cost_price?.MIN_VALUE,
				max_price: filtersData.cost_price?.MAX_VALUE
			};
		}

		if (filtersData.standard_price) {
			this.pageConfig.standard_price = {
				min_price: filtersData.standard_price?.MIN_VALUE,
				max_price: filtersData.standard_price?.MAX_VALUE
			};
		}

		if (filtersData.drug_formulary) {
			const checkedformularyIds = filtersData.drug_formulary
				.filter((item: any) => item.checked)
				.map((item: any) => item.value);
			this.pageConfig.formulary_ids = checkedformularyIds;
		} else {
			delete this.pageConfig.formulary_ids;
		}

		if (filtersData.drug_control_type_ids) {
			const checkeddrungGroupControlIds = filtersData.drug_control_type_ids
				.filter((item: any) => item.checked)
				.map((item: any) => item.value);
			this.pageConfig.drug_control_type_ids = checkeddrungGroupControlIds;
		} else {
			delete this.pageConfig.drug_control_type_ids;
		}

		if (filtersData.category_ids || filtersData.drug_family_ids || filtersData.drug_type_ids) {
			this.pageConfig.drug_group_others = {
				category_ids: [filtersData.category_ids],
				sub_category_ids: filtersData.sub_category_ids ?? [],
				drug_family_ids: filtersData.drug_family_ids,
				drug_type_ids: filtersData.drug_type_ids
			};
		} else {
			delete this.pageConfig.drug_group_others;
		}

		console.log("filre", filtersData);
	}

	public getUploadedRecords = (filters: any, file_id: number) => {
		return this.pharmacyItemWrapperService
			.getPharmacyItemUploadedRecords(filters, file_id)
			.pipe(this.pickFirstOrUntil());
	};

	private getPharmacyItemHistoryLogs(pharmacyItemID: number) {
		this.pharmacyItemWrapperService
			.getPharmacyItemHistoryLogs(pharmacyItemID)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const pharmacyItemHitoryLogs = this.formatePharmacyItemHistoryLogs(response.content);
					// this.pharmacyItemHistoryLogComponent.historyLogList = pharmacyItemHitoryLogs;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private formatePharmacyItemHistoryLogs(pharmacyItemLogs: CorpPharmacyItemViewModel[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [];
		pharmacyItemLogs.forEach((element: CorpPharmacyItemViewModel) => {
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

	public onViewActionClick(type: CorpPharmacyItemViewModel) {
    this.pharmacyItemViewComponent.itemId = type.id;
		this.pharmacyItemWrapperService
			.getPharmacyItemById(type.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.pharmacyItemViewComponent.viewModalData = { ...response };
					this.pharmacyItemViewComponent.showEdit = true;
					this.pharmacyItemViewComponent.showDelete = false;
					this.pharmacyItemViewComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public pharmacyItemViewActionEvent(event: any) {
		if (event.actionType == "history-log") {
			this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.onEditClicked(event.viewModalData.id);
		}
	}

	public onEditClicked(id: number) {
		this.router.navigateByUrl(`/corporate-management/pharmacy-catalog/pharmacy-item/${id}`);
	}

	public openDuplicateItemModal(pharmacyID: number) {
		this.matDialog
			.open(PharmacyItemDuplicateFormComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				panelClass: "pharmacy-item-duplicate-panel",
				data: {
					id: pharmacyID
				}
			})
			.afterClosed()
			.subscribe(result => {});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("pharmacy_item", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/pharmacy-catalog"
				},
				{
					label: this.translocoService.selectTranslate("pharmacy_catalog", {}, "breadcrumb"),
					url: "/corporate-management/pharmacy-catalog"
				},
				{
					label: this.translocoService.selectTranslate("pharmacy_item", {}, "breadcrumb"),
					url: "/corporate-management/pharmacy-catalog/pharmacy-item"
				}
			]
		});
	}
}
