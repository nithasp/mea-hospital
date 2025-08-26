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
import { formatDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import {
	formatChipset,
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject
} from "@shared/functions/utility.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import {
	IBtnCheckboxFilterConfig,
	IBtnDateFilterConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ICorpLabGroupFilter } from "@shared/models/interfaces/filters/ICorpLabGroup";
import { CorpLabGroupViewModel } from "@shared/models/view/corp-lab-group.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { LabGroupWrapperService } from "@shared/services/local-services/wrapper/corp-lab-group-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { LabGroupDetailViewComponent } from "../lab-group-detail-view/lab-group-detail-view.component";
import { LabGroupHistoryLogComponent } from "../lab-group-history-log/lab-group-history-log.component";

@Component({
	selector: "app-lab-group-list",
	templateUrl: "./lab-group-list.component.html",
	styleUrls: ["./lab-group-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabGroupListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("keywordTemplate") keywordTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	@ViewChild("labGroupDetailViewComponent") labGroupDetailViewComponent: LabGroupDetailViewComponent;
	@ViewChild("labGroupHistoryLogComponent") labGroupHistoryLogComponent!: LabGroupHistoryLogComponent;
	@ViewChild("labClassSpecimenIDTemplate") labClassSpecimenIDTemplate!: TemplateRef<any>;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_LAB_GROUP);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;
	public labGroupListData: CorpLabGroupViewModel[] = [];
	public columns: ITableColumn<CorpLabGroupViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: ICorpLabGroupFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public showActiveItems = new FormControl<boolean>(false);
	public specimenFilterConfig: IBtnCheckboxFilterConfig;
	public labClassFilterConfig: IBtnCheckboxFilterConfig;
	public startDateFilterConfig: IBtnDateFilterConfig;
	public resetBtnFilter = { value: false };

	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private labGroupWrapperService: LabGroupWrapperService,
		private labCatalogService: CropLabCatalogWrapperService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private matDialog: MatDialog
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit() {
		this.setDefaultPageV2(this.pageConfig);
		this.checkPermissions();
		this.initAutoCompleteAPI();
		this.setBreadcrumbV2();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
			this.setTableConfig();
			this.loadLabGroupList();
		}, TABLE_LOAD_DELAY);
	}

	public initAutoCompleteAPI() {
		const payload: ICommonFiltersV2 = {};

		this.labCatalogService.getAutoCompleteLabSpecimen(payload).pipe(this.pickFirstOrUntil()).subscribe((specimens: any) => {
			this.specimenFilterConfig = {
				buttonText$: this.translocoService.selectTranslate("specimen", {}, "corporateManagement"),
				items: specimens.content,
				showAvatarOnValue: true,
				label$: this.translocoService.selectTranslate("specimen", {}, "corporateManagement")
			};
		});

		this.labCatalogService.getAutoCompleteLabClass(payload).pipe(this.pickFirstOrUntil()).subscribe((labClass: any) => {
			this.labClassFilterConfig = {
				buttonText$: this.translocoService.selectTranslate("lab_class", {}, "corporateManagement"),
				items: labClass.content,
				showAvatarOnValue: false,
				label$: this.translocoService.selectTranslate("lab_class", {}, "corporateManagement")
			};
		});
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORPORATE_MANAGMENT_LAB_GROUP);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadLabGroupList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_LAB_GROUP as string
		);
	}

	public setFilterConfig() {
		this.startDateFilterConfig = {
			buttonText$: this.translocoService.selectTranslate("start_date", {}, "corporateManagement"),
			label$: this.translocoService.selectTranslate("start_date", {}, "corporateManagement")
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
							displayValue$: this.translocoService.selectTranslate("lab_group_id", {}, "corporateManagement"),
							value: "item_id"
						},
						{
							id: "item_name_english",
							displayValue$: this.translocoService.selectTranslate("lab_group_name_en", {}, "corporateManagement"),
							value: "item_name_english"
						},
						{
							id: "search_keyword",
							displayValue$: this.translocoService.selectTranslate("keyword", {}, "corporateManagement"),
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
		this.loadLabGroupList();
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		delete this.pageConfig.specimen;
		delete this.pageConfig.lab_class;
		delete this.pageConfig.start_date;
		delete this.pageConfig.is_active;
	}

	public specimenFilterEmit(event: Array<any>) {
		if (event.length) {
			this.pageConfig.specimen = event.toString();
		} else {
			delete this.pageConfig.specimen;
		}
		this.loadLabGroupList();
	}

	public labClassFilterEmit(event: Array<any>) {
		if (event.length) {
			this.pageConfig.lab_class = event.toString();
		} else {
			delete this.pageConfig.lab_class;
		}
		this.loadLabGroupList();
	}

	public startDateFilterEmit(event: string | null) {
		if (!!event) {
			this.pageConfig.start_date = formatDateTime(event, "DD-MM-YYYY");
		} else {
			delete this.pageConfig.start_date;
		}
		this.loadLabGroupList();
	}

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadLabGroupList();
	}

	public formatKeywordData(row: CorpLabGroupViewModel) {
		return formatChipset(row.search_keyword ?? []);
	}

	public loadLabGroupList() {
		this.isLoading = true;

		this.labGroupWrapperService
			.getLabGroupList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.labGroupListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onTableColumnChanges(data: any) {}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadLabGroupList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadLabGroupList();
	}

	public viewHistoryLog(labGroupID: number) {
		this.getLabGroupHistoryLogs(labGroupID);
		this.labGroupHistoryLogComponent.toggleDrawer();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("lab_group_id", {}, "corporateManagement"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				minWidth: "120px",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("lab_group_name_en", {}, "corporateManagement"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "23%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("lab_group_name_th", {}, "corporateManagement"),
				valueFieldPath: ["item_name_local"],
				fieldId: "item_name_local",
				width: "23%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("keyword", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "keyword",
				width: "8%",
				cellTemplate: this.keywordTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("lab_class", {}, "corporateManagement"),
				valueFieldPath: ["lab_class", "lab_class_name"],
				fieldId: "lab_class",
				width: "21%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("specimen", {}, "corporateManagement"),
				valueFieldPath: ["specimen", "specimen_detail"],
				fieldId: "specimen",
				width: "21%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("income_type", {}, "corporateManagement"),
				valueFieldPath: ["income_type", "name"],
				fieldId: "income_type",
				width: "10%",
				sortable: true,
				show: false,
				hide: true
			},

			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corporateManagement"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corporateManagement"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "8%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corporateManagement"),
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
		] as ITableColumn<CorpLabGroupViewModel>[];
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	private getUploadedRecords = (filters: any, file_id: number) => {
		return this.labGroupWrapperService.getLabGroupUploadedRecords(filters, file_id).pipe(this.pickFirstOrUntil());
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
				columnLabel: this.translocoService.selectTranslate("lab_group_id", {}, "corporateManagement"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("lab_group_name_en", {}, "corporateManagement"),
				valueFieldPath: ["item_name_english"],
				fieldId: "item_name_english",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("keyword", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "keyword",
				width: "8%",
				cellTemplate: this.keywordTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("lab_class_specimen_id", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "lab_class_id",
				width: "23%",
				cellTemplate: this.labClassSpecimenIDTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corporateManagement"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corporateManagement"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "8%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("remark_note", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "remark",
				width: "13%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corporateManagement"),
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
						module_name: "lab_group"
					},
					bulkUploadColumns: tableColumns,
					getRecords: this.getUploadedRecords,
					viewModalRef: this.labGroupDetailViewComponent
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this.loadLabGroupList();
			});
	}

	private getLabGroupHistoryLogs(labGroupID: number) {
		this.labGroupWrapperService
			.getLabGroupHistoryLogs(labGroupID)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const labGroupHistoryLogs = this.formateLabGroupHistoryLogs(response.content);
					this.labGroupHistoryLogComponent.historyLogList = labGroupHistoryLogs;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private formateLabGroupHistoryLogs(labGroupLogs: CorpLabGroupViewModel[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [];
		labGroupLogs.forEach((element: CorpLabGroupViewModel) => {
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

	public onViewActionClick(type: CorpLabGroupViewModel) {
		this.labGroupWrapperService
			.getLabGroupById(String(type.id))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.labGroupDetailViewComponent.viewModalData = { ...response };
					this.labGroupDetailViewComponent.showEdit = true;
					this.labGroupDetailViewComponent.showDelete = false;
					this.labGroupDetailViewComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onEditClicked(id: number) {
		this.router.navigateByUrl(`/corporate-management/lab-catalog/lab-group/${id}?edit=true`);
	}	
	public labGroupViewActionEvent(event: { actionType: string; viewModalData: CorpLabGroupViewModel }) {
		this.labGroupDetailViewComponent.toggleDrawer();
		if (event.actionType == "history-log") {
			this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.onEditClicked(event.viewModalData.id);
		}
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("lab_group", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/lab-catalog"
				},
				{
					label: this.translocoService.selectTranslate("lab_catalog", {}, "breadcrumb"),
					url: "/corporate-management/lab-catalog"
				},
				{
					label: this.translocoService.selectTranslate("lab_group", {}, "breadcrumb"),
					url: "/corporate-management/lab-catalog/lab-group"
				}
			]
		});
	}
}
