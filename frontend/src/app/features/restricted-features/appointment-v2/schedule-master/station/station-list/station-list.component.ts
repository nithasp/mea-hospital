import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENUS_KEYS, MAIN_MENU_ROUTES, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MAX_MODAL_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { ScheduleStatusEnum } from "@shared/enums/schedule-master.enum";
import {
	getCurrentNursingStation,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { IFilterData, IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { IScheduleMasterStaffFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { IScheduleMasterStationFilters } from "@shared/models/interfaces/filters/IScheduleMasterStationFilters";
import { NurseStationViewModel } from "@shared/models/view/nurse-station.view";
import { ScheduleMasterStaffViewModel } from "@shared/models/view/schedule-master-staff.view";
import { ScheduleMasterStationViewModal } from "@shared/models/view/scheduled-master-station.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { forkJoin, finalize } from "rxjs";
import { AddStationComponent } from "../add-station/add-station.component";
import { StaffFilterComboHelper } from "./staff-list-filter-combo.helper";
import { ActiveTypeEnum } from "@shared/enums/active-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";

@Component({
	selector: "app-station-list",
	templateUrl: "./station-list.component.html",
	styleUrls: ["./station-list.component.scss"]
})
export class StationListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("scheduleStatusTemplate") scheduleStatusTemplate!: TemplateRef<any>;
	@ViewChild("resourceStatusTemplate") resourceStatusTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.APPOINTMENT_SCHEDULE_MASTER_STAFF_LIST);
	public listingTileEnum = ListingTileEnum;
	public statusEnum = StatusEnum;
	public scheduleStatusEnum = ScheduleStatusEnum;

	public stationListData: ScheduleMasterStationViewModal[] = [];
	public columns: ITableColumn<ScheduleMasterStationViewModal>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isEnumLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: IScheduleMasterStationFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_as: "desc",
		sort_on: "updatedAt"
	};
	public totalItems: number = 0;
	public resetBtnFilter = { value: false };
	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];
	public scheduleStatusOptions: Array<AutoCompleteOption<any>> = [];
	public resourceStatusOptions: Array<AutoCompleteOption<any>> = [];
	public isNurseView: boolean = false;
	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private authenticationService: AuthenticationService,
		private masterDataService: MasterDataService,
		private sharedWrapperService: SharedWrapperService,
		private scheduleMasterWrapperService: ScheduleMasterWrapperService,
		private matDialog: MatDialog,
		private filterComboHelper: StaffFilterComboHelper
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.getEnumData();

		const currentUser = this.authenticationService.currentUser;

		this.isNurseView = currentUser.medType.label === StaffTypeEnum.NURSE;

		if(this.isNurseView) {
			this.pageConfig.station_uuid = getCurrentNursingStation();
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.setFilterConfig();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	getEnumData() {
		this.isEnumLoading = true;
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.SCHEDULE_STATUS }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.RESOURCE_STATUS })
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumLoading = false))
			)
			.subscribe({
				next: ([scheduleStatus, resourceStatus]) => {
					this.scheduleStatusOptions = scheduleStatus;
					this.resourceStatusOptions = resourceStatus;
					this.loadStationList();
				}
			});
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.APPOINTMENT_SCHEDULE_MASTER_STAFF_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadStationList();
		}
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER as string
		);
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadStationList();
	}

	public pageFilterReset(filterData: any) {
		delete this.pageConfig.is_active;
	}

	public loadStationList() {
		this.isLoading = true;

		this.scheduleMasterWrapperService
			.getStationList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if(this.isNurseView && response.content[0]) {
						this.routeToDetail(response.content[0]);
					}
					this.stationListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadStationList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadStationList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("station_id", {}, "scheduleMaster"),
				valueFieldPath: ["station_id"],
				fieldId: "station_id"
			},
			{
				columnLabel: this.translocoService.selectTranslate("station_name", {}, "scheduleMaster"),
				valueFieldPath: ["station_name"],
				fieldId: "station_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("hospital", {}, "scheduleMaster"),
				valueFieldPath: ["hospital_name"],
				fieldId: "hospital_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "scheduleMaster"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("schedule_status", {}, "scheduleMaster"),
				valueFieldPath: ["schedule_status"],
				fieldId: "schedule_status",
				cellTemplate: this.scheduleStatusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("resource_status", {}, "scheduleMaster"),
				valueFieldPath: ["is_active"],
				fieldId: "resource_status",
				cellTemplate: this.resourceStatusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "scheduleMaster"),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate
			}
		];
	}

	private setFilterConfig() {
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
							id: "station_id",
							displayValue$: this.translocoService.selectTranslate("station_id", {}, "scheduleMaster"),
							value: "staff_id"
						},
						{
							id: "station_name",
							displayValue$: this.translocoService.selectTranslate("station_name", {}, "scheduleMaster"),
							value: "staff_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public async setComboFilterConfig() {
		await this.filterComboHelper.populateHospitalDepartment();
		await this.filterComboHelper.fetchNurseStationId();
		this.filtersComboList = [
			this.filterComboHelper.scheduleStatus,
			this.filterComboHelper.resourceStatus
		];

		if(!this.isNurseView) {
			this.filtersComboList.splice(0, 1, this.filterComboHelper.hospitalDepartList);
		}
	}
	public handleFiltersSearch(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadStationList();
	}

	public routeToDetail(station: ScheduleMasterStationViewModal) {
		console.log(station);
		this.router.navigateByUrl(
			`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/station/station-details/${station.station_uuid}`
		);
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public handleComboFilters(filtersData: any) {
		let selectedStatus = filtersData.resource_status.filter((status: any) => status.checked === true);
		if (selectedStatus && selectedStatus.length && selectedStatus.length === 1) {
			this.pageConfig.is_active = selectedStatus[0].label === ActiveTypeEnum.ACTIVE ? 1 : 0;
		} else {
			delete this.pageConfig.is_active;
		}

		this.formatComboFilterParams(filtersData);
		this.loadStationList();
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.hospital) {
			this.pageConfig.hospital_uuid = filtersData.hospital;
		} else {
			delete this.pageConfig.hospital_uuid;
		}

		if (filtersData.department) {
			this.pageConfig.department_uuid = filtersData.department;
		} else {
			delete this.pageConfig.department_uuid;
		}

		if (filtersData.station) {
			this.pageConfig.station_uuid = filtersData.station;
		} else {
			delete this.pageConfig.station_uuid;
		}

		const checkedScheduleStatus = filtersData.schedule_status?.filter((item: any) => item.checked);
		if (checkedScheduleStatus?.length) {
			this.pageConfig.plan = checkedScheduleStatus.map((item: any) => {
				const scheduleName = item.label === "No Plan" ? "Unplanned" : "Planned";
				return scheduleName;
			});
		} else {
			delete this.pageConfig.plan;
		}

		const checkedResourceStatus = filtersData.resource_status?.filter((item: any) => item.checked);
		if (checkedResourceStatus.length === 1) {
			this.pageConfig.active = [Number(this.pageConfig.is_active)];
		} else {
			delete this.pageConfig.active;
		}
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("station", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("appointment", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}`
				},
				{
					label: this.translocoService.selectTranslate("schedule_master", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}`
				},
				{
					label: this.translocoService.selectTranslate("station", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff`
				}
			]
		});
	}

	public penAddStaffModal() {
		const dialogRef = this.matDialog.open(AddStationComponent, {
			autoFocus: false,
			width: MAX_MODAL_WIDTH,
			data: {},
			disableClose: true
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					this.loadStationList();
				}
			});
	}

	onDeleteStation(stationData: ScheduleMasterStationViewModal) {
		this.isLoading = true;

		this.scheduleMasterWrapperService
			.removeStations(stationData.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate("station_removed_successfully", {}, "scheduleMaster");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.loadStationList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
