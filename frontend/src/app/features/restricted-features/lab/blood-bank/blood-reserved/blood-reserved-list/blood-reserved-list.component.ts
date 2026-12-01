import { finalize, of } from "rxjs";

import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PrinterMenuModelComponent } from "@shared/components/feature/printer-menu-model/printer-menu-model.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { LabBloodBankStatusEnum, LabBloodBankTypeEnum } from "@shared/enums/lab-blood-bank.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { formatDate, formatLocalDateTime, isBefore } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { LabBloodReservedViewModel } from "@shared/models/view/lab-blood-reserved.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { LabBloodReservedWrapperService } from "@shared/services/local-services/wrapper/lab-blood-reserved-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { BloodDisposeComponent } from "../../shared/blood-dispose/blood-dispose.component";
import { BloodDispatchModalComponent } from "../blood-dispatch-modal/blood-dispatch-modal.component";

import { FilterComboHelper } from "./blood-reserved-list-filter-combo.helper";

@Component({
	selector: "app-blood-reserved-list",
	templateUrl: "./blood-reserved-list.component.html",
	styleUrls: ["./blood-reserved-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "labBloodBank" }]
})
export class BloodReservedListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("action") action!: TemplateRef<any>;
	@ViewChild("menuActionTemplate") menuActionTemplate!: TemplateRef<any>;

	public columns: ITableColumn<LabBloodReservedViewModel>[] = [];
	public listingTileEnum = ListingTileEnum;
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.LAB_BLOOD_BANK_RESERVED_LIST);
	public isFilterEmpty: boolean = true;
	public isLoading = true;
	public bloodReservedListData: LabBloodReservedViewModel[] = [];
	public filterConfig: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public hasWriteAccess = false;
	public isFilterOpen: boolean = false;
	public dispatchedList: Array<number> = [];
	public organizationId: string = "";
	public rowSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public bloodBankStatusEnum = LabBloodBankStatusEnum;
	public nurseStaffType: IMasterData | undefined;
	public rowSelected: Array<LabBloodReservedViewModel> = [];
	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];
	public resetBtnFilter = { value: false };
	public rowSelectionFormatter: ITableRowSelectionFormatter = {};

	constructor(
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private labBloodReservedWrapperService: LabBloodReservedWrapperService,
		private utilityService: UtilityService,
		private authenticationService: AuthenticationService,
		private matDialog: MatDialog,
		private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
		private filterComboHelper: FilterComboHelper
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
		this.checkForPreviousFilters();
		this.getCompanyDetails();
		this.getNurseStaffType();
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.LAB_BLOOD_BANK_RESERVED_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadBloodReservedList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_RESERVED as string
		);
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setFilterConfig();
			this.setTableConfig();
			this.setComboFilterConfig();
			this.loadBloodReservedList();
		}, TABLE_LOAD_DELAY);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("blood_reserved", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("lab", {}, "breadcrumb"),
					url: "/lab/blood-bank"
				},
				{
					label: this.translocoService.selectTranslate("blood_bank", {}, "breadcrumb"),
					url: "/lab/blood-bank"
				},
				{
					label: this.translocoService.selectTranslate("blood_reserved", {}, "breadcrumb"),
					url: "/lab/blood-bank/blood-reserved"
				}
			]
		});
	}

	public loadBloodReservedList() {
		this.isLoading = true;

		this.labBloodReservedWrapperService
			.getLabBloodReservedList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.bloodReservedListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					response.content.forEach(rowData => this.manageTableCheckBox(rowData));
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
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
							id: "bag_no",
							displayValue$: this.translocoService.selectTranslate("bag_no", {}, "labBloodBank"),
							value: "bag_no"
						},
						{
							id: "patient_id",
							displayValue$: this.translocoService.selectTranslate("patient_id", {}, "labBloodBank"),
							value: "patient_id"
						},
						{
							id: "patient_first_name",
							displayValue$: this.translocoService.selectTranslate("patient_first_name", {}, "labBloodBank"),
							value: "patient_first_name"
						},
						{
							id: "patient_middle_name",
							displayValue$: this.translocoService.selectTranslate("patient_middle_name", {}, "labBloodBank"),
							value: "patient_middle_name"
						},
						{
							id: "patient_last_name",
							displayValue$: this.translocoService.selectTranslate("patient_last_name", {}, "labBloodBank"),
							value: "patient_last_name"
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
		this.loadBloodReservedList();
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadBloodReservedList();
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.filterComboHelper.collectedDateFilter,
			this.filterComboHelper.expiredDateFilter,
			this.filterComboHelper.reservedDateFilter,
			this.filterComboHelper.transfusionDateFilter,
			this.filterComboHelper.bagTypeFilter,
			this.filterComboHelper.bloodGroupFilter,
			this.filterComboHelper.rhFilter,
			this.filterComboHelper.statusFilter
		];
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		this.pageConfig = defaultKeys;
	}

	manageTableCheckBox(rowData: LabBloodReservedViewModel) {
		// to add the default select data for api
		this.setRowSelectionFormatter();
	}

	private setRowSelectionFormatter() {
		this.rowSelectionFormatter = {
			disabled: (rowData: LabBloodReservedViewModel) => {
				return this.isRowDisabled(rowData);
			}
		};
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "labBloodBank"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "labBloodBank"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_first_name",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bag_no", {}, "labBloodBank"),
				valueFieldPath: ["blood_stock", "bag_no"],
				fieldId: "bloodStock.bag_no",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bag_type", {}, "labBloodBank"),
				valueFieldPath: ["blood_stock", "bag_type", "name"],
				fieldId: "bag_type_obj",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("blood_type", {}, "labBloodBank"),
				valueFieldPath: ["blood_stock", "blood_type", "item_name_english"],
				fieldId: "blood_type_obj",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("blood_group", {}, "labBloodBank"),
				valueFieldPath: ["blood_stock", "blood_group", "name"],
				fieldId: "blood_group_obj",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("blood_rh", {}, "labBloodBank"),
				valueFieldPath: ["blood_stock", "blood_rh_factor", "name"],
				fieldId: "blood_rh_factor_obj",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("reserved_date", {}, "labBloodBank"),
				valueFieldPath: ["reserved_date"],
				fieldId: "reserved_date",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("collected_date", {}, "labBloodBank"),
				valueFieldPath: ["blood_stock", "collected_date"],
				fieldId: "bloodStock.collected_date",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("expiry_date", {}, "labBloodBank"),
				valueFieldPath: ["blood_stock", "expiry_date"],
				fieldId: "bloodStock.expiry_date",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("transfusion_date", {}, "labBloodBank"),
				valueFieldPath: ["transfusion_date"],
				fieldId: "transfusion_date",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "labBloodBank"),
				valueFieldPath: ["reserved_note"],
				fieldId: "reserved_note",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "labBloodBank"),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.action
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

	private formatComboFilterParams(filtersData: any) {
		this.comboDateFilter(filtersData.collectedDate, "collected_date");
		this.comboDateFilter(filtersData.expiredDate, "expired_date");
		this.comboDateFilter(filtersData.reservedDate, "reserved_date");
		this.comboDateFilter(filtersData.transfusionDate, "transfusion_date");

		if (filtersData.bag_type && filtersData.bag_type.length) {
			const checkedIds = filtersData.bag_type.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.bag_types = checkedIds;
		}

		if (filtersData.blood_group && filtersData.blood_group.length) {
			const checkedIds = filtersData.blood_group.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.blood_groups = checkedIds;
		}

		if (filtersData.blood_group_rh && filtersData.blood_group_rh.length) {
			const checkedIds = filtersData.blood_group_rh.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.blood_rh_factors = checkedIds;
		}

		if (filtersData.status && filtersData.status.length) {
			const checkedIds = filtersData.status.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.reserved_status_list = checkedIds;
		}
	}

	public comboDateFilter(data: any, key: string) {
		if (data?.selectedItemId == "exactDate") {
			this.pageConfig[key] = {};
			this.pageConfig[key] = {
				type: "exact",
				date: data?.selectedDate ? formatLocalDateTime(data?.selectedDate, "DD-MM-YYYY") : ""
			};
		} else if (data?.selectedItemId == "dateRange") {
			this.pageConfig[key] = {
				type: "range",
				date_from: data?.selectedDateRange ? formatLocalDateTime(data?.selectedDateRange?.begin, "DD-MM-YYYY") : "",
				date_to: data?.selectedDateRange?.end ? formatLocalDateTime(data?.selectedDateRange?.end, "DD-MM-YYYY") : ""
			};
		} else {
			delete this.pageConfig[key];
		}
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadBloodReservedList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadBloodReservedList();
	}

	public rowSelectionChanged(data: any) {
		this.rowSelection.clear();
		this.rowSelection.select(...data);
		this.dispatchedList = [];
		this.dispatchedList = data.map((rowData: any) => rowData.id);
	}

	public onSingleDispatch(bloodDetail: LabBloodReservedViewModel) {
		if (this.isRowDisabled(bloodDetail)) {
			return;
		}
		this.dispatchedList = [];
		this.dispatchedList.push(bloodDetail.id);
		this.openDispatchModal();
	}

	public onMultipleDispatch() {
		this.openDispatchModal();
	}

	public onViewReport() {}

	public openBloodDispose(id: number | null = null) {
		this.matDialog
			.open(BloodDisposeComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				data: {
					id: id,
					type: LabBloodBankTypeEnum.RESERVED
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				if (result) {
					this.loadBloodReservedList();
				}
			});
	}

	public openDispatchModal() {
		this.dispatchedList = [...new Set(this.dispatchedList)];
		this.matDialog
			.open(BloodDispatchModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					dispatchedList: this.dispatchedList,
					organizationId: this.organizationId,
					nurseStaffData: this.nurseStaffType
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: any) => {
					if (data) {
						this.loadBloodReservedList();
						this.dispatchedList = [];
						this.rowSelected = [];
					}
				}
			});
	}

	public onCancel(reserveId: number) {
		this.isLoading = true;
		this.labBloodReservedWrapperService
			.cancelBloodReservation(reserveId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate("cancel_reservation_successfully", {}, "labBloodBank");
					this.utilityService.showSnackBarCloseLabel(successMessage);

					this.loadBloodReservedList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public openReserveReport(bloodStock: LabBloodReservedViewModel) {
		this.matDialog
			.open(PrinterMenuModelComponent, {
				autoFocus: false,
				width: "800px",
				height: "600px",
				hasBackdrop: true,
				data: {
					printMenus: [
						{
							id: bloodStock.id,
							name: this.translocoService.selectTranslate("blood_bag_sticker", {}, "labBloodBank")
						}
					]
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {});
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data.idUlid;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private getNurseStaffType() {
		this.staffWrapperService
			.getStaffType(true, StaffTypeEnum.NURSE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.nurseStaffType = response;
				}
			});
	}

	public isRowDisabled(rowData: LabBloodReservedViewModel): boolean {
		const today = formatDate(new Date());
		const isBeforeDate = isBefore(rowData.blood_stock.expiry_date, today);
		return (
			rowData.reserved_status === this.bloodBankStatusEnum.DISPOSED ||
			rowData.reserved_status === this.bloodBankStatusEnum.EXPIRED
		);
	}
}
