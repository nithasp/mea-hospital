import { MedicalCodeWrapperService } from "@shared/services/local-services/wrapper/medical-code-wrapper.service";
import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import {
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject,
	setNullIfEmpty
} from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { Observable, finalize, of } from "rxjs";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { IMedicalCodeFilter } from "@shared/models/interfaces/filters/IMedicalCodeFilters";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { FormControl } from "@angular/forms";
import { HistoryLogComponent, HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { MedicalCodeChildViewComponent } from "./medical-code-child-view/medical-code-child-view.component";
import { UploadedFilesListComponent } from "@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list.component";
import { formatDateTime } from "@shared/functions/date.functions";
import { HistoryLogValueTypeEnum } from "@shared/enums/history-log-value-type.enum";

@Component({
	selector: "app-medical-code",
	templateUrl: "./medical-code.component.html",
	styleUrls: ["./medical-code.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class MedicalCodeComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("keywordTemplate") keywordTemplate!: TemplateRef<any>;
	@ViewChild("historyLogComponent") historyLogComponent!: HistoryLogComponent;
	@ViewChild("medicalCodeChildViewComponent") medicalCodeChildViewComponent: MedicalCodeChildViewComponent;

	public parentId: string = "";
	public parentName: string = "";
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_MEDICAL_CODE);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;
	public totalItems: number = 0;
	public medicalCodeParentList: MedicalCodeChildViewModal[] = [];
	public columns: ITableColumn<MedicalCodeChildViewModal>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: IMedicalCodeFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public showIsActive = new FormControl<boolean>(false);

	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private changeDetectorRef: ChangeDetectorRef,
		private matDialog: MatDialog,
		private medicalCodeWrapperService: MedicalCodeWrapperService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit() {
		this.parentId = this.activateRoute.snapshot.params["id"];
		this.parentName = this.activateRoute.snapshot.queryParams["name"];
		this.setDefaultPageV2(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadMedicalCodeChildList();
		}, TABLE_LOAD_DELAY);
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORPORATE_MANAGMENT_INCOME_TYPE);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadMedicalCodeChildList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].INCOME_TYPE as string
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
							id: "code_id",
							displayValue$: of(this.parentName),
							value: "code_id"
						},
						{
							id: "english_name",
							displayValue$: this.translocoService.selectTranslate("description", {}, "corporateManagement"),
							value: "english_name"
						},
						{
							id: "regional_name",
							displayValue$: this.translocoService.selectTranslate("description_reginal", {}, "corporateManagement"),
							value: "regional_name"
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
		this.loadMedicalCodeChildList();
	}

	public loadMedicalCodeChildList() {
		this.isLoading = true;
		this.pageConfig.child = true;
		this.pageConfig.master_code_id = this.parentId;
		this.medicalCodeWrapperService
			.getAllMedicalCodeChildList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.medicalCodeParentList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onDownloadClick() {}

	public getUploadedRecords = (filters: any, file_id: number) => {
		return this.medicalCodeWrapperService.getIncomeTypeUploadedRecords(filters, file_id).pipe(
			this.pickFirstOrUntil(),
			finalize(() => (this.isLoading = false))
		);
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
				columnLabel: this.translocoService.selectTranslate("code", {}, "corporateManagement"),
				valueFieldPath: ["code_id"],
				fieldId: "code_id",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("description", {}, "corporateManagement"),
				valueFieldPath: ["english_name"],
				fieldId: "english_name",
				width: "15%",
				sortable: true
			},

			{
				columnLabel: this.translocoService.selectTranslate("description_reginal", {}, "corporateManagement"),
				valueFieldPath: ["regional_name"],
				fieldId: "regional_name",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("category_large", {}, "corporateManagement"),
				valueFieldPath: ["large_category"],
				fieldId: "large_category",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("sub_category", {}, "corporateManagement"),
				valueFieldPath: ["medium_category"],
				fieldId: "medium_category",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("chronic_disease_type", {}, "corporateManagement"),
				valueFieldPath: ["chronic_disease_name"],
				fieldId: "chronic_disease_name",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("remark", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "remark",
				width: "15%"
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
						module_name: "medical_code",
						param_one: this.parentId
					},
					bulkUploadColumns: tableColumns,
					getRecords: this.getUploadedRecords,
					viewModalRef: this.medicalCodeChildViewComponent
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this.loadMedicalCodeChildList();
			});
	}

	public onAddNewClick() {
		this.router.navigateByUrl(
			`/corporate-management/medical-code-list/medical-code/create/${this.parentId}?name=${this.parentName}`
		);
	}

	public onViewActionClick(child: MedicalCodeChildViewModal) {
		const params = { child: true };
		this.medicalCodeWrapperService
			.getMedicalCodeChildById(Number(child.id), params)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.medicalCodeChildViewComponent.viewModalData = { ...response };
					this.medicalCodeChildViewComponent.parentName = this.parentName;
					this.medicalCodeChildViewComponent.showEdit = true;
					this.medicalCodeChildViewComponent.showDelete = false;
					this.medicalCodeChildViewComponent.toggleDrawer();
				},
				error: error => {
					this.utilityService.displayErrorSnackbarWithMessage(error.error.data);
				}
			});
	}

	public onEditActionClick(childId: number | null) {
		this.router.navigateByUrl(
			`/corporate-management/medical-code-list/medical-code/edit/${this.parentId}/${childId}?name=${this.parentName}`
		);
	}

	public medicalCodeViewActionEvent(event: { actionType: string; viewModalData: MedicalCodeChildViewModal }) {
		this.medicalCodeChildViewComponent.toggleDrawer();
		if (event.actionType == "history-log") {
			this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.onEditActionClick(event.viewModalData.id);
		}
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadMedicalCodeChildList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadMedicalCodeChildList();
	}

	public mapKeywords(row: MedicalCodeChildViewModal) {
		const keyWords = row?.keywords || [];

		return keyWords.reduce((acc, keyword, index) => {
			const id = index;
			const value = keyword;
			return [...acc, { id, value }];
		}, [] as IChipSet[]);
	}

	public viewHistoryLog(medicalCodeID: number) {
		this.getMedicalCodeChildHistoryLogs(medicalCodeID);
		this.historyLogComponent.toggleDrawer();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of(this.parentName),
				valueFieldPath: ["code_id"],
				fieldId: "code_id",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("description", {}, "corporateManagement"),
				valueFieldPath: ["english_name"],
				fieldId: "english_name",
				width: "25%",
				sortable: true
			},

			{
				columnLabel: this.translocoService.selectTranslate("description_reginal", {}, "corporateManagement"),
				valueFieldPath: ["regional_name"],
				fieldId: "regional_name",
				width: "25%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("keywords", {}, "corporateManagement"),
				valueFieldPath: ["keywords"],
				fieldId: "keywords",
				cellTemplate: this.keywordTemplate,
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corporateManagement"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				width: "8%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "action",
				width: "8%",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle"
			}
		];
	}

	public isShowActiveList() {
		if (this.showIsActive.value == true) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadMedicalCodeChildList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	private getMedicalCodeChildHistoryLogs(medicalCodeID: number) {
		const params = { child: true };
		this.medicalCodeWrapperService
			.getMedicalCodeChildHistoryLogs(medicalCodeID, params)
			.pipe(
				this.pickFirstOrUntil()
				//finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const medicalCodeChildHitoryLogs = this.formatMedicalCodeChildListHistoryLogs(response.content);
					this.historyLogComponent.historyLogList = medicalCodeChildHitoryLogs;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private formatMedicalCodeChildListHistoryLogs(
		medicalCodeLogs: MedicalCodeChildViewModal[] = []
	): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [] as any;
		medicalCodeLogs.forEach((element: MedicalCodeChildViewModal) => {
			lists.push({
				title: `${element.updated_at} by ${element.updated_by_name ?? "N/A"}`,
				columns: [
					{
						name: this.translocoService.translate("status", {}, "corporateManagement"),
						value: element.is_active,
						type: HistoryLogValueTypeEnum.CHIP_STATUS
					},
					{
						name: this.translocoService.translate("code_list", {}, "corporateManagement"),
						value: element.master_code_name
					},
					{ name: this.translocoService.translate("code_id", {}, "corporateManagement"), value: element.code_id },
					{
						name: this.translocoService.translate("description", {}, "corporateManagement"),
						value: element.english_name
					},
					{
						name: this.translocoService.translate("description_reginal", {}, "corporateManagement"),
						value: element.regional_name
					},
					{
						name: this.translocoService.translate("keyword", {}, "corporateManagement"),
						value: element.keywords?.map(x => {
							return { id: x, value: x };
						}),
						type: HistoryLogValueTypeEnum.CHIP_SET
					},
					{
						name: this.translocoService.translate("category_large", {}, "corporateManagement"),
						value: element.large_category
					},
					{
						name: this.translocoService.translate("category_medium", {}, "corporateManagement"),
						value: element.medium_category
					},
					{
						name: this.translocoService.translate("chronic_disease_type", {}, "corporateManagement"),
						value: element.chronic_disease_name
					}
				],
				panelExpanded: false
			});
		});
		return lists;
	}
}
