import { finalize, of } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PrinterMenuModelComponent } from "@shared/components/feature/printer-menu-model/printer-menu-model.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { LabBloodBankStatusEnum, LabBloodBankTypeEnum } from "@shared/enums/lab-blood-bank.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { ILabBloodBankFilter } from "@shared/models/interfaces/filters/ILabBloodBankFilter";
import { LabBloodDispatchedViewModel } from "@shared/models/view/lab-blood-dispatched.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { LabBloodDispatchedWrapperService } from "@shared/services/local-services/wrapper/lab-blood-dispatched-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { BloodDisposeComponent } from "../../shared/blood-dispose/blood-dispose.component";
import { ReturnBloodComponent } from "../return-blood/return-blood.component";

import { FilterComboHelper } from "./blood-dispatched-list-filter-combo.helper";

@Component({
	selector: "app-blood-dispatched-list",
	templateUrl: "./blood-dispatched-list.component.html",
	styleUrls: ["./blood-dispatched-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "labBloodBank" }]
})
export class BloodDispatchedListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("patientNameTemplate") patientNameTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("noteTemplate") noteTemplate!: TemplateRef<any>;
	@ViewChild("menuActionTemplate") menuActionTemplate!: TemplateRef<any>;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.LAB_BLOOD_BANK_DISPATCHED_LIST);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;
	public bloodBankStatusEnum = LabBloodBankStatusEnum;
	public bloodDispatchedListData: LabBloodDispatchedViewModel[] = [];
	public columns: ITableColumn<LabBloodDispatchedViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: ILabBloodBankFilter = {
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
	public filtersComboList: IFiltersComboConfig[] = [];
	public resetBtnFilter = { value: false };
	public activeFilter: IFiltersComboConfig = {} as any;

	constructor(
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private bloodDispatchedWrapperService: LabBloodDispatchedWrapperService,
		private breadcrumpV2: BreadcrumbV2Helper,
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
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
			this.setTableConfig();
			this.setComboFilterConfig();
			this.loadBloodDispatchedList();
		}, TABLE_LOAD_DELAY);
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.LAB_BLOOD_BANK_DISPATCHED_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadBloodDispatchedList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_DISPATCHED as string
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
						},
						{
							id: "dispatcher_full_name",
							displayValue$: this.translocoService.selectTranslate("dispatcher", {}, "labBloodBank"),
							value: "dispatcher_full_name"
						},
						{
							id: "collector_full_name",
							displayValue$: this.translocoService.selectTranslate("collector", {}, "labBloodBank"),
							value: "collector_full_name"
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
			this.filterComboHelper.collectedDateFilter,
			this.filterComboHelper.expiredDateFilter,
			this.filterComboHelper.dispatchedDateFilter,
			this.filterComboHelper.bagTypeFilter,
			this.filterComboHelper.bloodGroupFilter,
			this.filterComboHelper.rhFilter,
			this.filterComboHelper.statusFilter
		];
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadBloodDispatchedList();
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadBloodDispatchedList();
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

	public loadBloodDispatchedList() {
		this.isLoading = true;

		this.bloodDispatchedWrapperService
			.getLabBloodDispatchedList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.bloodDispatchedListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.sequenceFieldEdit = {};
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadBloodDispatchedList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadBloodDispatchedList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "labBloodBank"),
				valueFieldPath: ["blood_reserved", "patient_id"],
				fieldId: "bloodReserved.patient_id",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "labBloodBank"),
				valueFieldPath: null,
				fieldId: "bloodReserved.patient_first_name",
				cellTemplate: this.patientNameTemplate,
				width: "12%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bag_no", {}, "labBloodBank"),
				valueFieldPath: ["blood_reserved", "blood_stock", "bag_no"],
				fieldId: "bloodReserved.bloodStock.bag_no",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bag_type", {}, "labBloodBank"),
				valueFieldPath: ["blood_reserved", "blood_stock", "bag_type", "name"],
				fieldId: "bag_type_obj",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("blood_type", {}, "labBloodBank"),
				valueFieldPath: ["blood_reserved", "blood_stock", "blood_type", "item_name_english"],
				fieldId: "bloodReserved.bloodStock.blood_type_obj.item_name_english",
				width: "12%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("blood_group", {}, "labBloodBank"),
				valueFieldPath: ["blood_reserved", "blood_stock", "blood_group", "name"],
				fieldId: "bloodReserved.bloodStock.blood_group_obj.name",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("blood_rh", {}, "labBloodBank"),
				valueFieldPath: ["blood_reserved", "blood_stock", "blood_rh_factor", "name"],
				fieldId: "bloodReserved.bloodStock.blood_rh_factor_obj.name",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("collected_date", {}, "labBloodBank"),
				valueFieldPath: ["blood_reserved", "blood_stock", "collected_date"],
				fieldId: "bloodReserved.bloodStock.collected_date",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("expired_date", {}, "labBloodBank"),
				valueFieldPath: ["blood_reserved", "blood_stock", "expiry_date"],
				fieldId: "bloodReserved.bloodStock.expiry_date",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatched_date", {}, "labBloodBank"),
				valueFieldPath: ["dispatched_date"],
				fieldId: "dispatched_date",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatcher", {}, "labBloodBank"),
				valueFieldPath: ["dispatcher_full_name"],
				fieldId: "dispatcher_full_name",
				width: "13%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("collector", {}, "labBloodBank"),
				valueFieldPath: ["collector_full_name"],
				fieldId: "collector_full_name",
				width: "13%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "labBloodBank"),
				valueFieldPath: ["dispatched_status"],
				fieldId: "stock_status",
				cellTemplate: this.statusTemplate,
				width: "8%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "labBloodBank"),
				valueFieldPath: null,
				fieldId: "note",
				cellTemplate: this.noteTemplate,
				width: "5%"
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

	public openBloodReturn(id: number | null = null) {
		this.matDialog
			.open(ReturnBloodComponent, {
				width: DIALOG_WIDTH,
				autoFocus: false,
				data: {
					id: id
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				if (result === "OPEN_DISPOSE") {
					this.openBloodDispose(id);
				} else if (result) {
					this.loadBloodDispatchedList();
				}
			});
	}

	public revertToStock(id: number) {
		this.isLoading = true;
		this.bloodDispatchedWrapperService
			.revertToBloodStock(id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"reverted_to_blood_stock_successfully",
						{},
						"labBloodBank"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.loadBloodDispatchedList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public openDispatchedBloodReport(dispatchedBloodStock: LabBloodDispatchedViewModel) {
		this.matDialog
			.open(PrinterMenuModelComponent, {
				autoFocus: false,
				width: "800px",
				height: "600px",
				hasBackdrop: true,
				data: {
					printMenus: [
						{
							id: dispatchedBloodStock.blood_reserved.id,
							name: this.translocoService.selectTranslate("blood_bag_sticker", {}, "labBloodBank")
						}
					]
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {});
	}

	public openBloodDispose(id: number | null = null) {
		this.matDialog
			.open(BloodDisposeComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				data: {
					id: id,
					type: LabBloodBankTypeEnum.DISPATCHED
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				if (result) {
					this.loadBloodDispatchedList();
				}
			});
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.collected_date?.selectedItemId == "exactDate") {
			this.pageConfig.collected_date = {
				type: "exact",
				date: filtersData.collected_date?.selectedDate
					? formatLocalDateTime(filtersData.collected_date?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.collected_date?.selectedItemId == "dateRange") {
			this.pageConfig.collected_date = {
				type: "range",
				date_from: filtersData.collected_date?.selectedDateRange
					? formatLocalDateTime(filtersData.collected_date?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.collected_date?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.collected_date?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.collected_date;
		}

		if (filtersData.expired_date?.selectedItemId == "exactDate") {
			this.pageConfig.expired_date = {
				type: "exact",
				date: filtersData.expired_date?.selectedDate
					? formatLocalDateTime(filtersData.expired_date?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.expired_date?.selectedItemId == "dateRange") {
			this.pageConfig.expired_date = {
				type: "range",
				date_from: filtersData.expired_date?.selectedDateRange
					? formatLocalDateTime(filtersData.expired_date?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.expired_date?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.expired_date?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.expired_date;
		}

		if (filtersData.dispatched_date?.selectedItemId == "exactDate") {
			this.pageConfig.dispatched_date = {
				type: "exact",
				date: filtersData.dispatched_date?.selectedDate
					? formatLocalDateTime(filtersData.dispatched_date?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.dispatched_date?.selectedItemId == "dateRange") {
			this.pageConfig.dispatched_date = {
				type: "range",
				date_from: filtersData.dispatched_date?.selectedDateRange
					? formatLocalDateTime(filtersData.dispatched_date?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.dispatched_date?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.dispatched_date?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.dispatched_date;
		}

		if (filtersData.bag_type?.length) {
			const checkedIds = filtersData.bag_type.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.bag_types = checkedIds;
		}

		if (filtersData.blood_group?.length) {
			const checkedIds = filtersData.blood_group.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.blood_groups = checkedIds;
		}

		if (filtersData.blood_group_rh?.length) {
			const checkedIds = filtersData.blood_group_rh.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.blood_rh_factors = checkedIds;
		}

		if (filtersData.status?.length) {
			const checkedIds = filtersData.status.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.dispatched_status_list = checkedIds;
		}
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("blood_dispatched", {}, "breadcrumb"),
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
					label: this.translocoService.selectTranslate("blood_dispatched", {}, "breadcrumb"),
					url: "/lab/blood-bank/blood-dispatched"
				}
			]
		});
	}
}
