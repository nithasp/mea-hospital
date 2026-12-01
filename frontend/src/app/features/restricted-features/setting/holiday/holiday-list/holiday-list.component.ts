import { Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, DIALOG_WIDTH_LG, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HolidayViewModel } from "@shared/models/view/holiday.view";
import { Observable, of, tap } from "rxjs";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterDateTimeConfig,
	IMultipleCheckboxFilterconfig
} from "@shared/models/interfaces/computed/IFilter";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { TranslocoService } from "@jsverse/transloco";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { getDefaultErrorHandlerConfig } from "@shared/functions/utility.functions";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { finalize } from "rxjs/operators";
import { getEndOfDay, getEndOfYear, getStartOfDay, getStartOfYear } from "@shared/functions/date.functions";
import { AddHolidayComponent } from "../add-holiday/add-holiday.component";
import { InactiveHolidayDialogComponent } from "../inactive-holiday-dialog/inactive-holiday-dialog.component";
import { MatDialog } from "@angular/material/dialog";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { HolidayStatusEnum } from "@shared/enums/holidayStatus.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { SnackbarData } from "@ui/snackbar/snackbar.type";
import { IHoliday } from "@shared/models/interfaces/http/IHoliday";
import { SnackbarService } from "@ui/snackbar/snackbar.service";
import { HolidayStatusPayload } from "@shared/models/payload/holiday-status.payload";

@Component({
	selector: "app-holiday-list",
	templateUrl: "./holiday-list.component.html",
	styleUrls: ["./holiday-list.component.scss"]
})
export class HolidayListComponent extends BaseComponent implements OnInit {
	@ViewChild("statusTemplateRef") statusTemplateRef!: TemplateRef<any>;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;

	filterConfig: Array<IFilterConfig> = [];
	columns: ITableColumn<HolidayViewModel>[] = [];

	pageConfig: ICommonFilters = {
		q: {
			filters: {
				organizationIdUlid: undefined,
				startDate: getStartOfYear(),
				endDate: getEndOfYear()
			},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	holidayViewData: HolidayViewModel[];
	totalItems$: Observable<number>;
	totalItems: number;
	hasWriteAccess: boolean;

	organizationId: string;
	isFetchingData = true;

	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.HOLIDAY_LIST);
	holidayStatus: AutoCompleteOption<IMasterData>[] = [];

	constructor(
		private generalAdminWrapperService: GeneralAdminWrapperService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		private translocoService: TranslocoService,
		private snackbarService: SnackbarService,
		private autoCompleteService: AutocompleteService,
		private matDialog: MatDialog
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	institutionDropdown = (pageConfig: ICommonFilters, search: string) => {
		return this.companyWrapperService.getAllInstitutionForAutoComplete(pageConfig);
	};

	holidayStatusApiCall = (pageConfig: ICommonFilters, search: string) => {
		return this.autoCompleteService.getMasterType(MasterDataEnum.HOLIDAY_STATUS).pipe(
			this.pickFirstOrUntil(),
			tap(response => {
				if (!response) return;
				this.holidayStatus = response;
			})
		);
	};

	ngOnInit() {
		this.initComponent();
		this.getCompanyDetails();
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: company => {
					if (!company.idUlid) {
						return;
					}
					this.organizationId = company.idUlid;
					const { filters } = this.pageConfig.q;
					if (filters) {
						filters.organizationIdUlid = this.organizationId;
					}
				}
			});
	}

	initComponent() {
		this.setDefaultPage(this.pageConfig);
		// this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	handleFilters(filterData: IFilterData) {
		if (!filterData) return;
		const { filters } = this.pageConfig.q;
		if (filters) {
			filters.startDate = (filterData?.dateRangeInput1?.begin as string)
				? getStartOfDay(filterData?.dateRangeInput1?.begin as string)
				: undefined;
			filters.endDate = (filterData?.dateRangeInput1?.end as string)
				? getEndOfDay(filterData?.dateRangeInput1?.end as string)
				: undefined;
			filters.institutes = filterData?.autocompleteInput1 as string[];
			filters.holidayStatuses = filterData?.multipleCheckbox1 as number[];
		}
		this.handlePageOnFiltersChange(this.pageConfig);
		this.getHolidayListData();
	}

	getHolidayListData() {
		this.isFetchingData = true;
		this.totalItems$ = this.generalAdminWrapperService.getHolidayCount(this.pageConfig).pipe(
			tap(count => {
				this.totalItems = count;
			})
		);
		this.generalAdminWrapperService
			.getHolidayList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isFetchingData = false;
				})
			)
			.subscribe({
				next: response => {
					this.holidayViewData = response.items;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.getHolidayListData();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getHolidayListData();
	}

	getStatusTemplaeteColor(label: HolidayStatusEnum) {
		switch (label) {
			case HolidayStatusEnum.ACTIVE:
				return StatusEnum.success;
			case HolidayStatusEnum.INACTIVE:
				return StatusEnum.accent;
			default:
				return StatusEnum.neutral;
		}
	}

	openAddHolidayDialog(isEdit = false, holidayId?: string) {
		const dialogRef = this.matDialog
			.open(AddHolidayComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: {
					organizationId: this.organizationId,
					holidayStatus: this.holidayStatus,
					holidayId,
					isEdit
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
          const {mode} = response;
          switch (mode) {
            case "edit":
              this.setHolidayStatus(response.statusPayload);
						  this.getHolidayListData();
              break;
            case "delete":
              this.getSnackBarForDelete(holidayId as string);
              this.setHolidayStatus(response.statusPayload);
              this.getHolidayListData();
              break;
            case "add":
              this.getHolidayListData();
              break;
          }
				}
			});
	}


  setHolidayStatus(payload: HolidayStatusPayload){
    this.generalAdminWrapperService.addStatusHoliday(payload).pipe(this.pickFirstOrUntil()).subscribe()
  }


	openInactiveHolidayDialog(status: boolean, holidayId: string) {
		this.matDialog
			.open(InactiveHolidayDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					isDelete: false,
					isReactive: status,
					title: this.translocoService.translate(`${status ? "Inactive " : "Re-active "} Entry`, {}, "shared"),
					description: this.translocoService.translate(
						`Are you sure you want to ${status ? " inactive " : " re-active "} this entry?`,
						{},
						"shared"
					),
					buttonText: this.translocoService.translate(`${status ? "Inactive" : "Active"}`, {}, "shared"),
					icon: "history",
					holidayId,
					holidayStatus: this.holidayStatus
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.getSnackBarForInactive(status, holidayId);
					this.getHolidayListData();
				}
			});
	}

	getSnackBarForDelete(holidayId: string) {
		const snackbarData = new SnackbarData(
			this.translocoService.translate(`Delete holiday has been saved successfully`, {}, "shared")
		);
		snackbarData.status = "success";
		snackbarData.actions = [
			{
				title$: of("Undo"),
				callbackFn: () => {
					this.undoDeleteActiveStatus(holidayId, true, true);
					this.snackbarService.dismiss();
				}
			}
		];
		this.snackbarService.open(snackbarData);
	}

	getSnackBarForInactive(status: boolean, holidayId: string) {
		const text = status ? "Inactive" : "Reactive";
		const snackbarData = new SnackbarData(
			this.translocoService.translate(`${text} holiday has been saved successfully`, {}, "shared")
		);
		snackbarData.status = "success";
		snackbarData.actions = [
			{
				title$: of("Undo"),
				callbackFn: () => {
					this.undoDeleteActiveStatus(holidayId, status);
					this.snackbarService.dismiss();
				}
			}
		];
		this.snackbarService.open(snackbarData);
	}

	undoDeleteActiveStatus(holidayId: string, status = true, isDelete = false) {
		const inActiveHolidayId = this.holidayStatus.find(
			item => item.value === (status ? HolidayStatusEnum.INACTIVE : HolidayStatusEnum.ACTIVE)
		)?.id;
		const retrieveObs$: Observable<IHoliday | { status: boolean }> = isDelete
			? this.generalAdminWrapperService.retrieveDeletedHoliday(holidayId)
			: this.generalAdminWrapperService.inactiveHoliday(holidayId, { holidayStatus: inActiveHolidayId });
		retrieveObs$.pipe(this.pickFirstOrUntil()).subscribe({
			next: () => {
				this.getHolidayListData();
			},
			error: err => this.utilityService.displayErrorSnackbar(err)
		});
	}

	private checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.generalAdmin].HOLIDAY as string
		);
	}

	private setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.DATE_RANGE_INPUT1,
				type: "date-range",
				config: {
					label: this.translocoService.selectTranslate("Date Range", {}, "shared"),
					placeholder$: this.translocoService.selectTranslate("Select Range", {}, "shared"),
					defaultValue: {
						begin: getStartOfYear(),
						end: getEndOfYear()
					}
				} as IFilterDateTimeConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.institutionDropdown.bind(this),
					placeholder$: this.translocoService.selectTranslate("Institution", {}, "shared"),
					isPaginatedData: true,
					isAsyncData: true,
					multiple: true
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX1,
				type: "multiple_checkbox",
				config: {
					dataObs$: this.holidayStatusApiCall.bind(this),
					labelTemplateRef: this.statusTemplateRef,
					headerText$: this.translocoService.selectTranslate("Status", {}, "shared"),
					isAsyncData: true,
					isPaginatedData: false,
					changeType: "submit",
					multiple: true,
					showSelectionCount: true
				} as IMultipleCheckboxFilterconfig
			}
		];
	}

	private checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.GENERAL_ADMIN_HOLIDAY);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
		this.getHolidayListData();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Holiday Data", {}, "shared"),
				valueFieldPath: null,
				fieldId: "holidayDate",
				width: "15%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Holiday Name", {}, "shared"),
				valueFieldPath: ["holidayName"],
				fieldId: "holidayName",
				width: "15%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Holiday Name Local", {}, "shared"),
				valueFieldPath: ["holidayNameLocal"],
				fieldId: "holidayNameLocal",
				width: "15%",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Institution(s)", {}, "shared"),
				valueFieldPath: ["institutions"],
				fieldId: "institution",
				width: "15%",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "shared"),
				valueFieldPath: ["statusLabel"],
				fieldId: "statusLabel",
				width: "50px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Note", {}, "shared"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "35%",
				show: true
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				pinned: "right",
				show: true
			}
		];
	}
}
