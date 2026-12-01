import { finalize } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HistoryLogComponent, HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { HistoryLogValueTypeEnum } from "@shared/enums/history-log-value-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { formatDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IMedicalCodeFilter } from "@shared/models/interfaces/filters/IMedicalCodeFilters";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MedicalCodeWrapperService } from "@shared/services/local-services/wrapper/medical-code-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { MedicalCodeFormModalComponent } from "./medical-code-form-modal/medical-code-form-modal.component";
import { MedicalCodeParentViewComponent } from "./medical-code-parent-view/medical-code-parent-view.component";

@Component({
	selector: "app-medical-code-list",
	templateUrl: "./medical-code-list.component.html",
	styleUrls: ["./medical-code-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class MedicalCodeListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("historyLogComponent") historyLogComponent!: HistoryLogComponent;
	@ViewChild("medicalCodeParentViewComponent") medicalCodeParentViewComponent: MedicalCodeParentViewComponent;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_MEDICAL_CODE);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;

	public totalItems: number = 0;
	public medicalCodeParentList: MedicalCodeParentViewModel[] = [];
	public columns: ITableColumn<MedicalCodeParentViewModel>[] = [];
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
		this.setDefaultPageV2(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadMedicalCodeParentList();
		}, TABLE_LOAD_DELAY);
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORPORATE_MANAGMENT_MEDICAL_CODE);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadMedicalCodeParentList();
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
							id: "code_name",
							displayValue$: this.translocoService.selectTranslate("code_list_name", {}, "corporateManagement"),
							value: "code_name"
						},
						{
							id: "sequence",
							displayValue$: this.translocoService.selectTranslate("sequence", {}, "corporateManagement"),
							value: "sequence"
						},
						{
							id: "code_id",
							displayValue$: this.translocoService.selectTranslate("id", {}, "corporateManagement"),
							value: "code_id"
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
		this.loadMedicalCodeParentList();
	}

	public loadMedicalCodeParentList() {
		this.isLoading = true;

		this.medicalCodeWrapperService
			.getAllMedicalCodeParentList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response.total_elements ?? [];
					this.medicalCodeParentList = response.content ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public openMedicalCodeParentModal(isEditMode: boolean, id: number | null = null) {
		this.matDialog
			.open(MedicalCodeFormModalComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				panelClass: "medical-code-parent-form",
				data: {
					isEditMode: isEditMode,
					id: id
				}
			})
			.afterClosed()
      .pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				if (result) {
					this.loadMedicalCodeParentList();
				}
			});
	}

	public onViewActionClick(row: MedicalCodeParentViewModel) {
		this.medicalCodeWrapperService
			.getMedicalCodeParentById(row.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.medicalCodeParentViewComponent.viewModalData = { ...response };
					this.medicalCodeParentViewComponent.showEdit = true;
					this.medicalCodeParentViewComponent.showDelete = false;
					this.medicalCodeParentViewComponent.toggleDrawer();
				},
				error: error => {
					this.utilityService.displayErrorSnackbarWithMessage(error.error.data);
				}
			});
	}

	public medicalCodeViewActionEvent(event: { actionType: string; viewModalData: MedicalCodeParentViewModel }) {
		this.medicalCodeParentViewComponent.toggleDrawer();
		if (event.actionType == "history-log") {
			this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.openMedicalCodeParentModal(true, event.viewModalData.id);
		}
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadMedicalCodeParentList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadMedicalCodeParentList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("id", {}, "corporateManagement"),
				valueFieldPath: ["code_id"],
				fieldId: "code_id",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("code_list_name", {}, "corporateManagement"),
				valueFieldPath: ["code_name"],
				fieldId: "code_name",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("sequence", {}, "corporateManagement"),
				valueFieldPath: ["sequence"],
				fieldId: "sequence",
				width: "35%",
				sortable: true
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
		this.loadMedicalCodeParentList();
	}

	public viewHistoryLog(medicalCodeID: number) {
		this.getMedicalCodeParentHistoryLogs(medicalCodeID);
		this.historyLogComponent.toggleDrawer();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public openChildList(id: string, name: string) {
		this.router.navigate(["/corporate-management/medical-code-list/medical-code", id], { queryParams: { name: name } });
	}

	private getMedicalCodeParentHistoryLogs(medicalCodeID: number) {
		this.medicalCodeWrapperService
			.getMedicalCodeParentHistoryLogs(medicalCodeID)
			.pipe(
				this.pickFirstOrUntil()
				//finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const medicalCodeParentHitoryLogs = this.formatMedicalCodeParentListHistoryLogs(response.content);
					this.historyLogComponent.historyLogList = medicalCodeParentHitoryLogs;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private formatMedicalCodeParentListHistoryLogs(
		medicalCodeListLogs: MedicalCodeParentViewModel[] = []
	): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [] as any;
		medicalCodeListLogs.forEach((element: MedicalCodeParentViewModel) => {
			lists.push({
				title: `${element.updated_at} by ${element.updated_by_name ?? "N/A"}`,
				columns: [
					{
						name: this.translocoService.translate("status", {}, "corporateManagement"),
						value: element.is_active,
						type: HistoryLogValueTypeEnum.CHIP_STATUS
					},
					{
						name: this.translocoService.translate("code_list_name", {}, "corporateManagement"),
						value: element.code_name
					},
					{ name: this.translocoService.translate("code_list_id", {}, "corporateManagement"), value: element.code_id }
				],
				panelExpanded: false
			});
		});
		return lists;
	}
}
