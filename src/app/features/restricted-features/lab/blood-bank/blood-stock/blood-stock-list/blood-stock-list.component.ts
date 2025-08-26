import { finalize, of } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PrinterMenuModelComponent } from "@shared/components/feature/printer-menu-model/printer-menu-model.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_XL, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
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
import { LabBloodReservedViewModel } from "@shared/models/view/lab-blood-reserved.view";
import { LabBloodStockViewModel } from "@shared/models/view/lab-blood-stock.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { LabBloodStockWrapperService } from "@shared/services/local-services/wrapper/lab-blood-stock-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { AlertDialogComponent } from "../../shared/alert-dialog/alert-dialog.component";
import { BloodDisposeComponent } from "../../shared/blood-dispose/blood-dispose.component";
import { BloodReserveComponent } from "../blood-reserve/blood-reserve.component";
import { BloodStockCreateComponent } from "../blood-stock-create/blood-stock-create.component";

import { FilterComboHelper } from "./blood-stock-list-filter-combo.helper";

@Component({
	selector: "app-blood-stock-list",
	templateUrl: "./blood-stock-list.component.html",
	styleUrls: ["./blood-stock-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "labBloodBank" }]
})
export class BloodStockListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("noteTemplate") noteTemplate!: TemplateRef<any>;
	@ViewChild("reserveActionTemplate") reserveActionTemplate!: TemplateRef<any>;
	@ViewChild("menuActionTemplate") menuActionTemplate!: TemplateRef<any>;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.LAB_BLOOD_BANK_STOCK_LIST);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;
	public bloodBankStatusEnum = LabBloodBankStatusEnum;
	public bloodStockListData: LabBloodStockViewModel[] = [];
	public columns: ITableColumn<LabBloodStockViewModel>[] = [];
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

	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];
	public resetBtnFilter = { value: false };

	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private labBloodStockWrapperService: LabBloodStockWrapperService,
		private formBuilder: FormBuilder,
		private sharedWrapperService: SharedWrapperService,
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
			this.setComboFilterConfig();
			this.setTableConfig();
			this.loadbloodStockList();
		}, TABLE_LOAD_DELAY);
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.LAB_BLOOD_BANK_STOCK_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadbloodStockList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.lab].BLOOD_STOCK as string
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
							id: "blood_type",
							displayValue$: this.translocoService.selectTranslate("blood_type", {}, "labBloodBank"),
							value: "blood_type"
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
		this.loadbloodStockList();
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadbloodStockList();
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.filterComboHelper.collectedDateFilter,
			this.filterComboHelper.expiredDateFilter,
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

	public loadbloodStockList() {
		this.isLoading = true;

		this.labBloodStockWrapperService
			.getLabBloodStockList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.bloodStockListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.sequenceFieldEdit = {};
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadbloodStockList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadbloodStockList();
	}

	public openBloodStockCreate(isEdit: boolean = false, id: number | null = null) {
		this.matDialog
			.open(BloodStockCreateComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				data: {
					isEditMode: isEdit,
					id: id
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				if (result) {
					this.loadbloodStockList();
				}
			});
	}

	public openBloodDispose(id: number | null = null) {
		this.matDialog
			.open(BloodDisposeComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				data: {
					id: id,
					type: LabBloodBankTypeEnum.STOCK
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				if (result) {
					this.loadbloodStockList();
				}
			});
	}

	public openReserveBlood(bloodStock: LabBloodStockViewModel) {
		this.matDialog
			.open(BloodReserveComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				panelClass: "blood-reserve-panel",
				data: {
					bloodStockInfo: bloodStock
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				if (result) {
					this.loadbloodStockList();
				}
			});
	}

	public openBloodReserveSuccessAlert(response: LabBloodReservedViewModel) {
		this.matDialog
			.open(AlertDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: {
					reservedBloodStock: response
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {
				if (result) {
					this.openReserveReport(result);
				}
			});
	}

	public openReserveReport(reservedBloodStock: LabBloodReservedViewModel) {
		this.matDialog
			.open(PrinterMenuModelComponent, {
				autoFocus: false,
				width: "800px",
				height: "600px",
				hasBackdrop: true,
				data: {
					printMenus: [
						{
							id: reservedBloodStock.id,
							name: of("Blood Bag Sticker")
						}
					]
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(result => {});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("collected_date", {}, "labBloodBank"),
				valueFieldPath: ["collected_date"],
				fieldId: "collected_date",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("expired_date", {}, "labBloodBank"),
				valueFieldPath: ["expiry_date"],
				fieldId: "expiry_date",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bag_no", {}, "labBloodBank"),
				valueFieldPath: ["bag_no"],
				fieldId: "bag_no",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bag_type", {}, "labBloodBank"),
				valueFieldPath: ["bag_type", "name"],
				fieldId: "bag_type_obj",
				width: "12%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("blood_type", {}, "labBloodBank"),
				valueFieldPath: ["blood_type", "item_name_english"],
				fieldId: "blood_type_obj",
				width: "15%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("blood_group", {}, "labBloodBank"),
				valueFieldPath: ["blood_group", "name"],
				fieldId: "blood_group_obj",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("blood_rh", {}, "labBloodBank"),
				valueFieldPath: ["blood_rh_factor", "name"],
				fieldId: "blood_rh_factor_obj",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "labBloodBank"),
				valueFieldPath: ["stock_status"],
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
				columnLabel: this.translocoService.selectTranslate("action", {}, "labBloodBank"),
				valueFieldPath: null,
				fieldId: "action",
				width: "8%",
				cellTemplate: this.reserveActionTemplate,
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

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.collectedDate?.selectedItemId == "exactDate") {
			this.pageConfig.collected_date = {
				type: "exact",
				date: filtersData.collectedDate?.selectedDate
					? formatLocalDateTime(filtersData.collectedDate?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.collectedDate?.selectedItemId == "dateRange") {
			this.pageConfig.collected_date = {
				type: "range",
				date_from: filtersData.collectedDate?.selectedDateRange
					? formatLocalDateTime(filtersData.collectedDate?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.collectedDate?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.collectedDate?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.collected_date;
		}

		if (filtersData.expiredDate?.selectedItemId == "exactDate") {
			this.pageConfig.expired_date = {
				type: "exact",
				date: filtersData.expiredDate?.selectedDate
					? formatLocalDateTime(filtersData.expiredDate?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.expiredDate?.selectedItemId == "dateRange") {
			this.pageConfig.expired_date = {
				type: "range",
				date_from: filtersData.expiredDate?.selectedDateRange
					? formatLocalDateTime(filtersData.expiredDate?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.expiredDate?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.expiredDate?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.expired_date;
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
			this.pageConfig.stock_status_list = checkedIds;
		}
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("blood_stock", {}, "breadcrumb"),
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
					label: this.translocoService.selectTranslate("blood_stock", {}, "breadcrumb"),
					url: "/lab/blood-bank/blood-stock"
				}
			]
		});
	}
}
