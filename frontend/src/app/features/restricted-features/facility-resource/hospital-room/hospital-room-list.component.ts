import { Observable, of, switchMap, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { HospitalRoomViewModel } from "@shared/models/view/hospital-room.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { HospitalRoomWrapperService } from "@shared/services/local-services/wrapper/hospital-room-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-hospital-room-list",
	templateUrl: "./hospital-room-list.component.html",
	styleUrls: ["./hospital-room-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class HospitalRoomListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("assignedEquipment") assignedEquipment: TemplateRef<any>;
	@ViewChild("hospitalRoomViewTemplate") hospitalRoomViewTemplate: TemplateRef<any>;
	@ViewChild("action") action: TemplateRef<any>;

	hospitalRoomData: HospitalRoomViewModel[] = [];
	columns: ITableColumn<HospitalRoomViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = true;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.FACILITY_RESOURCE_HOSPITAL_ROOM);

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
		private hospitalRoomWrapperService: HospitalRoomWrapperService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private translocoService: TranslocoService,
		private matDialog: MatDialog
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].HOSPITAL_ROOM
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
							id: "hospitalRoomId",
							displayValue$: this.translocoService.selectTranslate("Room Code", {}, "facilityResource"),
							value: "Room Code"
						},
						{
							id: "hospitalRoomName",
							displayValue$: this.translocoService.selectTranslate("Room Name", {}, "facilityResource"),
							value: "Room Name"
						},
						{
							id: "hospitalRoomNumber",
							displayValue$: this.translocoService.selectTranslate("Room #", {}, "facilityResource"),
							value: "Room #"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.FACILITY_RESOURCE_HOSPITAL_ROOM);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadHospitalRoomList();
		}
	}

	onAddNewHospitalRoomClick() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, { relativeTo: this.route });
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const roomSearchText = setNullIfEmpty(searchText as string);
		this.pageConfig.q.searches = {
			id: filterData.groupSelectSearch1.selectedItemId === "hospitalRoomId" ? roomSearchText : null,
			title: filterData.groupSelectSearch1.selectedItemId === "hospitalRoomName" ? roomSearchText : null,
			roomNo: filterData.groupSelectSearch1.selectedItemId === "hospitalRoomNumber" ? roomSearchText : null
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadHospitalRoomList();
	}

	loadHospitalRoomList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.autocompleteService
			.getMasterType(MasterDataEnum.RESOURCE_CONTAINER_TYPES)
			.pipe(
				tap(response => {
					const resourceContainerTypeId = response.filter(value => value.value === "Room")[0].id;
					this.pageConfig.q.filters = {
						...this.pageConfig.q.filters,
						resourceContainerType: resourceContainerTypeId as number,
						isActive: true
					};
					this.totalItems$ = this.hospitalRoomWrapperService
						.getHospitalRoomsCount(this.pageConfig)
						.pipe(tap(count => (this.totalItems = count)));
				}),
				switchMap(response => {
					return this.hospitalRoomWrapperService.getAllHospitalRooms(this.pageConfig);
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
				next: response => {
					this.hospitalRoomData = response.items;
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadHospitalRoomList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadHospitalRoomList();
	}

	openHospitalRoomModal(isEditMode: boolean, hospitalRoom: HospitalRoomViewModel | null = null) {
		this.navigateFromListingWithPageState(this.router, [hospitalRoom?.idUlid, "edit"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	onViewRoom(hospitalRoom: HospitalRoomViewModel) {
		this.navigateFromListingWithPageState(this.router, [hospitalRoom?.idUlid, "info"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	openDeleteModal(hospitalRoom: HospitalRoomViewModel) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate(
						"Once deleted, the room will become inactive and linked stations and equipment will be detached automatically. Are you sure you want to delete this room?",
						{},
						"facilityResource"
					),
					title: this.translocoService.selectTranslate("Delete Room", {}, "facilityResource"),
					deleteActionCallback: () => this.deleteHospitalRoom(hospitalRoom.idUlid),
					successMsg: this.translocoService.translate("Hospital Room Deleted successfully", {}, "facilityResource")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.updateData(hospitalRoom.idUlid);
					}
				}
			});
	}

	private deleteHospitalRoom = (hospitalRoomIdUlid: string) => {
		return this.hospitalRoomWrapperService.inactiveHospitalRoom(hospitalRoomIdUlid);
	};

	updateData(hospitalId: string) {
		let data = [...this.hospitalRoomData];
		data = data.filter(value => value.idUlid !== hospitalId);
		this.hospitalRoomData = [...data];
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Room Name", {}, "facilityResource"),
				valueFieldPath: ["roomName"],
				fieldId: "roomName",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Room Code", {}, "facilityResource"),
				valueFieldPath: ["roomCode"],
				fieldId: "roomCode",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Room #", {}, "facilityResource"),
				valueFieldPath: ["roomNumber"],
				fieldId: "room",
				width: "8%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Hospital/Clinic", {}, "facilityResource"),
				valueFieldPath: ["institutionLabel"],
				fieldId: "institution",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Department", {}, "facilityResource"),
				valueFieldPath: ["departmentLabel"],
				fieldId: "department",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Building and Floor", {}, "facilityResource"),
				valueFieldPath: ["buildingAndFloor"],
				fieldId: "buildingFloor",
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Room Type", {}, "facilityResource"),
				valueFieldPath: ["roomTypeLabel"],
				fieldId: "roomType",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Attach Station", {}, "facilityResource"),
				valueFieldPath: ["assignStationLabel"],
				fieldId: "assignStation",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Equipment", {}, "facilityResource"),
				valueFieldPath: ["assignedEquipmentLabel"],
				fieldId: "assignedEquipment",
				cellTemplate: this.assignedEquipment,
				width: "15%"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.action,
				pinned: "right"
			}
		];
	}
}
