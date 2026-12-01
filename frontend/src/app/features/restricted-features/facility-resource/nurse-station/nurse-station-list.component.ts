import { Observable, of, switchMap, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { NurseStationViewModel } from "@shared/models/view/nurse-station.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-nurse-station-list",
	templateUrl: "./nurse-station-list.component.html",
	styleUrls: ["./nurse-station-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class NurseStationListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("preferOutlets") preferOutlets!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("stationViewTemplate") stationViewTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	nurseStationData: NurseStationViewModel[] = [];
	columns: ITableColumn<NurseStationViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = true;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.FACILITY_RESOURCE_NURSE_STATION);

	statusEnum = StatusEnum;

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private masterDataService: MasterDataService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	ngOnInit(): void {
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].STATION_MANAGEMENT
		);
	}

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [
						{
							id: "nurseStationId",
							displayValue$: this.translocoService.selectTranslate("Station Code", {}, "facilityResource"),
							value: "Station Code"
						},
						{
							id: "nurseStationName",
							displayValue$: this.translocoService.selectTranslate("Station Name", {}, "facilityResource"),
							value: "Station Name"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.FACILITY_RESOURCE_NURSE_STATION);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadNurseStationList();
		}
	}

	onAddNewNurseStationClick() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, { relativeTo: this.route });
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const stationSearchText = setNullIfEmpty(searchText as string);
		this.pageConfig.q.searches = {
			id: filterData.groupSelectSearch1.selectedItemId === "nurseStationId" ? stationSearchText : null,
			title: filterData.groupSelectSearch1.selectedItemId === "nurseStationName" ? stationSearchText : null
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadNurseStationList();
	}

	loadNurseStationList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(
				tap(response => {
					const nurseStationId = response.items.filter(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)[0].idInt;
					this.pageConfig.q.filters = {
						...this.pageConfig.q.filters,
						facilityResourceType: nurseStationId as number
					};
					this.totalItems$ = this.masterDataService
						.getFacilityResourceCount(this.pageConfig)
						.pipe(tap(count => (this.totalItems = count)));
				}),
				switchMap(response => {
					return this.nurseStationWrapperService.getAllNurseStations(this.pageConfig);
				})
			)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: nurseStationData => {
					this.nurseStationData = nurseStationData.items;
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadNurseStationList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadNurseStationList();
	}

	onEditNurseStation(isEditMode: boolean, nurseStation: NurseStationViewModel) {
		this.navigateFromListingWithPageState(this.router, [nurseStation?.idUlid, "edit"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	onViewNurseStation(nurseStation: NurseStationViewModel) {
		this.navigateFromListingWithPageState(this.router, [nurseStation?.idUlid, "info"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Station Name", {}, "facilityResource"),
				valueFieldPath: ["nurseStationName"],
				fieldId: "title",
				width: "12%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Station Code", {}, "facilityResource"),
				valueFieldPath: ["nurseStationCode"],
				fieldId: "id",
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Station Type", {}, "facilityResource"),
				valueFieldPath: ["nurseStationTypeLabel"],
				fieldId: "type",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Hospital/Clinic", {}, "facilityResource"),
				valueFieldPath: ["institutionLabel"],
				fieldId: "institution",
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Department", {}, "facilityResource"),
				valueFieldPath: ["departmentLabel"],
				fieldId: "departmentName",
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Building and Floor", {}, "facilityResource"),
				valueFieldPath: ["buildingAndFloor"],
				fieldId: "buildingAndFloor",
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Prefer Outlets", {}, "facilityResource"),
				valueFieldPath: null,
				fieldId: "preferOutlets",
				width: "12%",
				cellTemplate: this.preferOutlets
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "facilityResource"),
				valueFieldPath: null,
				fieldId: "status",
				width: "8%",
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.actionTemplate,
				pinned: "right"
			}
		];
	}
}
