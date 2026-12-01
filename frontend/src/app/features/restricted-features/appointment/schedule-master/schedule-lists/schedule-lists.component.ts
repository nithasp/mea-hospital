/* eslint-disable prettier/prettier */
import { finalize, Observable, of, switchMap, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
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
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { SCHEDULE_LIST_MENU } from "../../shared/constants/schedule-list";
import { TableSortingColumnComponent } from "../../shared/table-sorting-column/table-sorting-column.component";

import { EquipmentScheduleListsComponent } from "./equipment-schedule-lists/equipment-schedule-lists.component";
import { StationScheduleListsComponent } from "./station-schedule-lists/station-schedule-lists.component";

interface Column {
	columnLabel: any;
	valueFieldPath: any;
	fieldId: string;
	width: string;
	sortable?: boolean;
	cellTemplate?: any;
	visible?: boolean;
	original?: Column;
}

interface TransformedColumn {
	name: string;
	visible: boolean;
	original: Column;
}

@Component({
	selector: "app-schedule-lists",
	templateUrl: "./schedule-lists.component.html",
	styleUrls: ["./schedule-lists.component.scss"]
})
export class ScheduleListsComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("action") action: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate: TemplateRef<any>;
	@ViewChild("specialtyTemplate") specialtyTemplate: TemplateRef<any>;
	@ViewChild("scheduleStatusTemplate") scheduleStatusTemplate: TemplateRef<any>;

	@ViewChild("cardActions") set cardActionsTemplate(content: TemplateRef<any>) {
		this.cardActionTemplateRef = content;
		this.setActionTemplate();
	}

	data: any[] = [];
	columns: any = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	filterStaffItems: any = [
		{ value: "1", checked: true, label: "Doctor" },
		{ value: "2", checked: true, label: "Nurse" },
		{ value: "3", checked: true, label: "Admin" },
		{ value: "4", checked: true, label: "Lorem" }
	];

	filterScheduleItems: any = [
		{ value: "1", checked: true, label: "Scheduled" },
		{ value: "2", checked: true, label: "Inactive" }
	];

	filterResourceItems: any = [
		{ value: "1", checked: true, label: "Active" },
		{ value: "2", checked: true, label: "Inactive" }
	];

	filterStationItems: any = [
		{ value: "1", checked: false, label: "Department 1" },
		{ value: "2", checked: false, label: "Department 2" },
		{ value: "3", checked: false, label: "Department 3" }
	];
	filterStationItems2: any = [
		{ value: "1", checked: false, label: "Station 1" },
		{ value: "2", checked: false, label: "Station 2" },
		{ value: "3", checked: false, label: "Station 3" }
	];

	isFilterEmpty: boolean = true;

	isLoading = true;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.APPOINTMENT_SCHEDULE_STAFF_LIST);

	statusEnum = StatusEnum;

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	cardActionTemplateRef: TemplateRef<any>;
	componentRef: ScheduleListsComponent | StationScheduleListsComponent | EquipmentScheduleListsComponent;

	organizationId: string;
	listingTabs = SCHEDULE_LIST_MENU;
	isSelectFilterOpen: boolean = false;
	currentOpenFilter: string = "";

	constructor(
		private authenticationService: AuthenticationService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private cdRef: ChangeDetectorRef,
		private route: ActivatedRoute,
		private router: Router,
		public dialog: MatDialog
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
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER
		);
	}

	getTooltipText(data: string[], maxItems: number): string {
		if (data.length > maxItems) {
			const remainingItems = data
				.slice(maxItems)
				.map(item => `- ${item}`)
				.join("\n");
			return remainingItems;
		}
		return "";
	}

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [
						{ id: "staffName", value: "Staff Name" },
						{ id: "staffId", value: "Staff Name ID" }
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.APPOINTMENT_SCHEDULE_STAFF_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadList();
		}
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const selectSearchText = setNullIfEmpty(searchText as string);
		this.pageConfig.q.searches = {
			staffId: filterData.groupSelectSearch1.selectedItemId === "staffId" ? selectSearchText : null,
			staffName: filterData.groupSelectSearch1.selectedItemId === "staffName" ? selectSearchText : null
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadList();
	}

	toggleSelectFilterOpen(): void {
		this.isSelectFilterOpen = !this.isSelectFilterOpen;
	}

	onFilterToggled(filterName: string) {
		this.currentOpenFilter = this.currentOpenFilter === filterName ? "" : filterName;
	}

	loadList() {
		this.isLoading = true;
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
					this.totalItems$ = of(1);
				}),
				switchMap(response => {
					const mockData$ = of({
						currentItemCount: 1,
						itemsPerPage: 15,
						pageIndex: 1,
						items: [
							{
								staff_id: "DR110122111",
								staff_type: "Doctor",
								staff_name: "Emma Kirina",
								specialty: ["Anesthesiologist", "ENT", "OBGYNE", "EAGYNE", "OBGYNE", "REWQ"],
								schedule_status: 1,
								resource_status: 1
							},
							{
								staff_id: "DR110122112",
								staff_type: "Doctor",
								staff_name: "Merley Bator",
								specialty: ["ENT"],
								schedule_status: 0,
								resource_status: 1
							},
							{
								staff_id: "DR110122113",
								staff_type: "Admin",
								staff_name: "Censor Uni",
								specialty: [],
								schedule_status: 1,
								resource_status: 0
							}
						]
					});

					return mockData$.pipe(
						this.pickFirstOrUntil(),
						finalize(() => {
							this.isLoading = false;
							this.changeDetectorRef.detectChanges();
						})
					);
				})
			)
			.subscribe({
				next: response => {
					this.data = response.items;
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Staff ID :"),
				valueFieldPath: ["staff_id"],
				fieldId: "staffId",
				width: "10%",
				sortable: true,
				visible: true
			},
			{
				columnLabel: of("Staff Type :"),
				valueFieldPath: ["staff_type"],
				fieldId: "staffType",
				width: "10%",
				visible: true
			},
			{
				columnLabel: of("Staff Name :"),
				valueFieldPath: ["staff_name"],
				fieldId: "staffName",
				width: "15%",
				visible: true
			},
			{
				columnLabel: of("Specialty :"),
				valueFieldPath: null,
				fieldId: "specialty",
				width: "25%",
				cellTemplate: this.specialtyTemplate,
				visible: true
			},
			{
				columnLabel: of("Schedule Status :"),
				valueFieldPath: null,
				fieldId: "scheduleStatus",
				width: "10%",
				cellTemplate: this.scheduleStatusTemplate,
				visible: true
			},
			{
				columnLabel: of("Resource Status :"),
				valueFieldPath: null,
				fieldId: "resourceStatus",
				width: "10%",
				cellTemplate: this.statusTemplate,
				visible: true
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.action,
				visible: true
			},
			{
				columnLabel: of("Plus"),
				valueFieldPath: null,
				fieldId: "plus",
				width: "0px",
				padding: "0px",
				margin: "10px 0px 0px 0px",
				cellTemplate: "Plus",
				visible: true
			}
		];
	}

	activateRouteHandler(event: any) {
		this.componentRef = event;
		this.setActionTemplate();
	}

	private setActionTemplate() {
		if (!this.componentRef || !this.cardActionTemplateRef) {
			return;
		}
		if (
			this.componentRef instanceof ScheduleListsComponent ||
			this.componentRef instanceof StationScheduleListsComponent ||
			this.componentRef instanceof EquipmentScheduleListsComponent
		) {
			this.componentRef.cardActionsTemplate = this.cardActionTemplateRef;
		} else {
			return;
		}
		this.cdRef.detectChanges();
	}

	CreateNewPlan() {
		// TODO:: need to route by list id
		this.router.navigateByUrl("/appointment/schedule-master/staff-plan");
	}

	// ? Sorting Table Col
	openTableSettings() {
		const transformedColumns = this.columns.map((column: Column) => ({
			name: column.fieldId,
			visible: true,
			original: column
		}));

		const dialogRef = this.dialog.open(TableSortingColumnComponent, {
			width: "255px",
			data: { columns: transformedColumns }
		});

		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe((result: TransformedColumn[]) => {
			if (result) {
				this.columns = result.map(column => column.original);
				this.columns.forEach((column: Column) => {
					column.visible = result.find(res => res.name === column.fieldId)?.visible;
				});
			}
		});
	}

	// ? Sorting Table Col
}
