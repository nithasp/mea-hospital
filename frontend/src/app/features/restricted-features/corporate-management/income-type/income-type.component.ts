import { finalize, of } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HistoryLogComponent, HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { UploadedFilesListComponent } from "@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { HistoryLogValueTypeEnum } from "@shared/enums/history-log-value-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import {
	avatarInitials,
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject
} from "@shared/functions/utility.functions";
import { IncomeTypeFormModel } from "@shared/models/forms/income-type.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IIncomeFilter } from "@shared/models/interfaces/filters/IIncomeFilter";
import { IncomeTypeViewModal } from "@shared/models/view/income-type.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IncomeTypeWrapperService } from "@shared/services/local-services/wrapper/income-type-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { IncomeFormModalComponent } from "./income-form-modal/income-form-modal.component";
import { IncomeTypeViewComponent } from "./income-type-view/income-type-view.component";

@Component({
	selector: "app-income-type",
	templateUrl: "./income-type.component.html",
	styleUrls: ["./income-type.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class IncomeTypeComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("menuActionTemplate") menuActionTemplate!: TemplateRef<any>;
	@ViewChild("typeTemplate") typeTemplate!: TemplateRef<any>;
	@ViewChild("sequenceCodeTemplate") sequenceCodeTemplate!: TemplateRef<any>;

	@ViewChild("optionTemplateRef") optionTemplateRef!: TemplateRef<any>;
	@ViewChild("historyLogComponent") historyLogComponent!: HistoryLogComponent;
	@ViewChild("incomeTypeViewComponent") incomeTypeViewComponent: IncomeTypeViewComponent;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_INCOME_TYPE);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;
	public incomeTypeListData: IncomeTypeViewModal[] = [];
	public columns: ITableColumn<IncomeTypeViewModal>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: IIncomeFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public enumTypeOption: AutoCompleteOption<any>[] = [];
	public showIsActive = new FormControl<boolean>(false);
	public isFilterOpen: boolean = false;
	public selectedType: number[] = [];
	public sequenceFieldEdit: any = {};
	public sequenceCodeFormArray: FormGroup<{ code: FormArray }>;

	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private incomeTypeWrapperService: IncomeTypeWrapperService,
		private formBuilder: FormBuilder,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit() {
		this.sequenceCodeFormArray = this.formBuilder.group({
			code: this.formBuilder.array([])
		});

		this.getEnumData();
		this.setDefaultPageV2(this.pageConfig);
		this.checkPermissions();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
			this.setTableConfig();
			this.loadIncomeTypeList();
		}, TABLE_LOAD_DELAY);
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORPORATE_MANAGMENT_INCOME_TYPE);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadIncomeTypeList();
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
							displayValue$: this.translocoService.selectTranslate("code_id", {}, "corporateManagement"),
							value: "code_id"
						},
						{
							id: "sequence",
							displayValue$: this.translocoService.selectTranslate("income_id", {}, "corporateManagement"),
							value: "sequence"
						},
						{
							id: "english_name",
							displayValue$: this.translocoService.selectTranslate("name_en", {}, "corporateManagement"),
							value: "english_name"
						},
						{
							id: "regional_name",
							displayValue$: this.translocoService.selectTranslate("name_th", {}, "corporateManagement"),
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
		this.loadIncomeTypeList();
	}

	public loadIncomeTypeList() {
		this.isLoading = true;

		this.incomeTypeWrapperService
			.getIncomeTypeList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.incomeTypeListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.sequenceFieldEdit = {};
					this.incomeTypeListData.map(_data => this.getSequenceCodeFormArray.push(this.addCodeFormControl()));
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onDownloadClick() {}

	public openIncomeTypeModal(isEdit: boolean = false, id: number | null = null) {
		this.matDialog
			.open(IncomeFormModalComponent, {
				maxHeight: "100vh",
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				panelClass: "income-type-panel",
				data: {
					isEditMode: isEdit,
					id: id
				}
			})
			.afterClosed()
			.subscribe(result => {
				if (result) {
					this.loadIncomeTypeList();
				}
			});
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadIncomeTypeList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadIncomeTypeList();
	}

	public viewHistoryLog(incomeTypeID: number) {
		this.getIncomeTypeHistoryLogs(incomeTypeID);
		this.historyLogComponent.toggleDrawer();
	}

	public addCodeFormControl(value: number | null = null) {
		return this.formBuilder.control<number | null>(value, {
			validators: [Validators.required, Validators.pattern(/^[0-9]+$/)],
			nonNullable: true
		});
	}

	public getFormControlByIndex(index: number): FormControl {
		return this.getSequenceCodeFormArray?.at(index) as FormControl;
	}

	public get getSequenceCodeFormArray() {
		return this.sequenceCodeFormArray.get("code") as FormArray;
	}

	public toggleFieldEdit(index: number, incomtType: IncomeTypeViewModal) {
		this.sequenceFieldEdit[index] = !this.sequenceFieldEdit[index];
		this.getFormControlByIndex(index).setValue(Number(incomtType.sequence_code));
	}

	public updateIncomeType(index: number, incomtType: IncomeTypeViewModal) {
		if (this.sequenceFieldEdit[index] && this.getFormControlByIndex(index)?.invalid) {
			return;
		}
		this.sequenceFieldEdit[index] = false;
		this.isLoading = true;
		let payload = IncomeTypeFormModel.mapFromViewModel(incomtType);
		payload.sequence_code = Number(this.getFormControlByIndex(index).value);
		this.incomeTypeWrapperService
			.updateIncomeType(incomtType.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"sequence_code_successfully",
						{},
						"corporateManagement"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.loadIncomeTypeList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("sequence", {}, "corporateManagement"),
				valueFieldPath: ["sequence_code"],
				fieldId: "sequence_code",
				cellTemplate: this.sequenceCodeTemplate,
				width: "6%",
				maxWidth: 200,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("code_id", {}, "corporateManagement"),
				valueFieldPath: ["code_id"],
				fieldId: "code_id",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("income_id", {}, "corporateManagement"),
				valueFieldPath: ["sequence"],
				fieldId: "sequence",
				width: "7%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("name_en", {}, "corporateManagement"),
				valueFieldPath: ["english_name"],
				fieldId: "english_name",
				width: "21%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("name_th", {}, "corporateManagement"),
				valueFieldPath: ["regional_name"],
				fieldId: "regional_name",
				width: "21%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("type", {}, "corporateManagement"),
				valueFieldPath: ["type_name"],
				fieldId: "type_name",
				cellTemplate: this.typeTemplate,
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corporateManagement"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				width: "8%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "action",
				width: "8%",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "menuAction",
				width: "6%",
				cellTemplate: this.menuActionTemplate,
				pinned: "right"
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

	private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.INCOME_TYPE
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.enumTypeOption = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public clearTypeFilter(callAPI = true) {
		this.isFilterOpen = false;
		this.selectedType = [];
		delete this.pageConfig.type;
		callAPI ? this.loadIncomeTypeList() : "";
	}

	public toggleTypeFilter() {
		this.isFilterOpen = !this.isFilterOpen;
	}

	public applyTypeFilter() {
		this.isFilterOpen = false;
		if (this.selectedType.length) {
			this.pageConfig.type = this.selectedType.toString();
		} else {
			delete this.pageConfig.type;
		}
		this.loadIncomeTypeList();
	}

	public onTypeChecked(type: any, i: number): void {
		if (!!type) {
			const isExiting = this.selectedType.find(ele => ele === this.enumTypeOption[i].id);
			if (!isExiting) {
				this.selectedType.push(this.enumTypeOption[i].id);
			}
		} else {
			const index = this.selectedType.findIndex(ele => ele === this.enumTypeOption[i].id);
			this.selectedType.splice(index, 1);
		}
	}

	public formatIncomeType(row: IncomeTypeViewModal) {
		const typeList = row.type_name ?? [];
		return typeList.map((ele: { id: number; name: string }) => {
			return { id: ele.id, value: ele.name };
		}) as IChipSet[];
	}

	public getUploadedRecords = (filters: any, file_id: number) => {
		return this.incomeTypeWrapperService.getIncomeTypeUploadedRecords(filters, file_id).pipe(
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
				columnLabel: this.translocoService.selectTranslate("sequence", {}, "corporateManagement"),
				valueFieldPath: ["sequence_code"],
				fieldId: "sequence_code",
				width: "6%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("code_id", {}, "corporateManagement"),
				valueFieldPath: ["code_id"],
				fieldId: "code_id",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("income_id", {}, "corporateManagement"),
				valueFieldPath: ["sequence"],
				fieldId: "sequence",
				width: "7%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("name_en", {}, "corporateManagement"),
				valueFieldPath: ["english_name"],
				fieldId: "english_name",
				width: "21%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("name_th", {}, "corporateManagement"),
				valueFieldPath: ["regional_name"],
				fieldId: "regional_name",
				width: "21%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("type", {}, "corporateManagement"),
				valueFieldPath: ["type_name"],
				fieldId: "type_name",
				cellTemplate: this.typeTemplate,
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("remark", {}, "corporateManagement"),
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
						module_name: "income_type"
					},
					bulkUploadColumns: tableColumns,
					getRecords: this.getUploadedRecords,
					viewModalRef: this.incomeTypeViewComponent
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this.loadIncomeTypeList();
			});
	}

	getInitials(data: any) {
		return avatarInitials(data.toString());
	}

	private getIncomeTypeHistoryLogs(incomeTypeID: number) {
		this.incomeTypeWrapperService
			.getIncomeTypeHistoryLogs(incomeTypeID)
			.pipe(
				this.pickFirstOrUntil()
				//finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const incomeTypeHitoryLogs = this.formateIncomeTypeHistoryLogs(response.content);
					this.historyLogComponent.historyLogList = incomeTypeHitoryLogs;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private formateIncomeTypeHistoryLogs(incomeTypeLogs: IncomeTypeViewModal[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [];
		incomeTypeLogs.forEach((element: IncomeTypeViewModal) => {
			lists.push({
				title: `${element.updated_at} by ${element.updated_by_name}`,
				columns: [
					{
						name: this.translocoService.translate("status", {}, "corporateManagement"),
						value: element.is_active,
						type: HistoryLogValueTypeEnum.CHIP_STATUS
					},
					{
						name: this.translocoService.translate("sequence", {}, "corporateManagement"),
						value: element.sequence_code
					},
					{ name: this.translocoService.translate("income_id", {}, "corporateManagement"), value: element.sequence },
					{ name: this.translocoService.translate("code_id", {}, "corporateManagement"), value: element.code_id },
					{
						name: this.translocoService.translate("type", {}, "corporateManagement"),
						value: element.type_name?.map(x => {
							return { id: x.id, value: x.name };
						}),
						type: HistoryLogValueTypeEnum.CHIP_SET
					},
					{ name: this.translocoService.translate("name_en", {}, "corporateManagement"), value: element.english_name },
					{ name: this.translocoService.translate("name_th", {}, "corporateManagement"), value: element.regional_name },
					{
						name: this.translocoService.translate("sso_income_grp_no", {}, "corporateManagement"),
						value: element.sso_income_group_no
					},
					{
						name: this.translocoService.translate("sso_income_grp", {}, "corporateManagement"),
						value: element.sso_income_group
					},
					{
						name: this.translocoService.translate("drg_income_grp", {}, "corporateManagement"),
						value: element.drg_income_group
					},
					{
						name: this.translocoService.translate("chi_income_grp", {}, "corporateManagement"),
						value: element.chi_income_group
					},
					{
						name: this.translocoService.translate("nk2_income_grp", {}, "corporateManagement"),
						value: element.nk2_income_group
					},
					{
						name: this.translocoService.translate("charge_item_income_group", {}, "corporateManagement"),
						value: element.charge_item_income_group
					},
					{
						name: this.translocoService.translate("ssn_income_group", {}, "corporateManagement"),
						value: element.ssn_income_group
					},
					{
						name: this.translocoService.translate("int_income_group", {}, "corporateManagement"),
						value: element.int_income_group
					}
				],
				panelExpanded: false
			});
		});
		return lists;
	}

	public onViewActionClick(type: IncomeTypeViewModal) {
		this.incomeTypeWrapperService
			.getIncomeTypeById(type.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.incomeTypeViewComponent.viewModalData = { ...response };
					this.incomeTypeViewComponent.showEdit = true;
					this.incomeTypeViewComponent.showDelete = false;
					this.incomeTypeViewComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public incomeTypeViewActionEvent(event: { actionType: string; viewModalData: IncomeTypeViewModal }) {
		this.incomeTypeViewComponent.toggleDrawer();
		if (event.actionType == "history-log") {
			this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.openIncomeTypeModal(true, event.viewModalData.id);
		}
	}
}
