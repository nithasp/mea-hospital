import { BehaviorSubject, EMPTY, Observable, of, Subscription, tap } from "rxjs";
import { filter } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BuildingFormModalComponent } from "@shared/components/feature/building-view/building-form-modal/building-form-modal.component";
import { FloorFormModalComponent } from "@shared/components/feature/building-view/floor-form-modal/floor-form-modal.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BuildingEntityEnum } from "@shared/enums/building-entity.enum";
import { ConcurrencyScopeEnum } from "@shared/enums/concurrency-scope.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { BuildingViewModel } from "@shared/models/view/building.view";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { FloorViewModel } from "@shared/models/view/floor.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { FloorWrapperService } from "@shared/services/local-services/wrapper/floor-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { ITableColumn, ITableRowClassFormatter } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-building-view",
	templateUrl: "./building-view.component.html",
	styleUrls: ["./building-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class BuildingViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("descriptionTemplate") descriptionTemplate: TemplateRef<any>;
	@ViewChild("noteTemplate") noteTemplate: TemplateRef<any>;
	@ViewChild("buildingActionTemplate") buildingActionTemplate: TemplateRef<any>;
	@ViewChild("floorActionTemplate") floorActionTemplate: TemplateRef<any>;

	buildingEntity: BuildingEntityEnum;
	buildingEntityEnum = BuildingEntityEnum;

	entityId: string | null = null;
	entityName: string;
	selectedBuilding: BuildingViewModel | null = null;

	isBuildingLoading = true;
	isFloorLoading = true;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_BUILDING_LIST);
	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;
	buildingList: BuildingViewModel[] = [];
	buildingColumns: ITableColumn<BuildingViewModel>[] = [];
	buildingTotalItems$: Observable<number>;
	buildingTotalItems: number;
	buildingPageConfig: ICommonFilters = {
		q: { pageSize: DEFAULT_PAGE_SIZE, includes: { medicalServiceOrg: true } },
		page: 1
	};
	buildingRowClassFormatter: ITableRowClassFormatter;

	floorList: FloorViewModel[] = [];
	floorColumns: ITableColumn<FloorViewModel>[] = [];
	floorPageConfig: ICommonFilters = {
		q: { filters: {}, searches: {}, pageSize: DEFAULT_PAGE_SIZE },
		page: 1
	};
	floorTotalItems$: Observable<number>;
	floorTotalItems: number = 0;

	buildingCount$ = new BehaviorSubject<number>(0);
	departmentCount$ = new BehaviorSubject<number>(0);

	floorSubscription: Subscription;

	constructor(
		private route: ActivatedRoute,
		private authenticationService: AuthenticationService,
		private buildingWrapperService: BuildingWrapperService,
		private floorWrapperService: FloorWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private clinicWrapperService: ClinicWrapperService,
		private autocompleteService: AutocompleteService,
		private concurrencyService: ConcurrencyService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private changeDetectorRef: ChangeDetectorRef,
		private departmentWrapperService: DepartmentWrapperService
	) {
		super();
	}

	get pageNumberBuilding(): number {
		return (this.buildingPageConfig.page as number) || 1;
	}

	get pageNumberFloor(): number {
		return (this.floorPageConfig.page as number) || 1;
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBuildingTableConfig();
			this.setFloorTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit() {
		this.checkPermissions();
		this.handleRouteData();
		this.handleConcurrency();
		this.loadEntityDetails();
		this.setFilterConfig();
		this.loadBuildings();
		this.loadCountDetails();
	}

	loadCountDetails() {
		const departmentFilterConfig: ICommonFilters = {
			q: { filters: { parentMsoIdUlid: <string>this.entityId } }
		};
		this.departmentWrapperService
			.getDepartmentCount(departmentFilterConfig)
			.pipe(filter(count => count !== this.departmentCount$.value))
			.subscribe({
				next: count => {
					this.departmentCount$.next(count);
				}
			});
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL);
	}

	handleConcurrency() {
		this.concurrencyService.handler(
			[
				{
					scope: ConcurrencyScopeEnum.UPDATE_BUILDING,
					refreshDataHandler: this.loadBuildings.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_FLOOR,
					refreshDataHandler: this.loadFloor.bind(this)
				}
			],
			this.unsubscribe$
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
							id: "buildingId",
							displayValue$: this.translocoService.selectTranslate("Building ID", {}, "shared"),
							value: "Building ID"
						},
						{
							id: "buildingName",
							displayValue$: this.translocoService.selectTranslate("Building Name", {}, "shared"),
							value: "Building Name"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	handleRouteData() {
		this.buildingEntity = this.route.snapshot.data["buildingEntity"];
		let entityId = null;
		if (this.buildingEntity === BuildingEntityEnum.HOSPITAL) {
			entityId = this.route.parent?.snapshot.paramMap.get("hospitalId");
		} else if (this.buildingEntity === BuildingEntityEnum.CLINIC) {
			entityId = this.route.parent?.snapshot.paramMap.get("clinicId");
		}
		this.entityId = entityId as string;
	}

	loadEntityDetails() {
		let obs$: Observable<HospitalViewModel | ClinicViewModel> = EMPTY;
		if (this.buildingEntity === BuildingEntityEnum.HOSPITAL) {
			obs$ = this.hospitalWrapperService.getHospital(this.entityId as string, false);
		} else if (this.buildingEntity === BuildingEntityEnum.CLINIC) {
			obs$ = this.clinicWrapperService.getClinic(this.entityId as string, false);
		}
		obs$.pipe(this.pickFirstOrUntil()).subscribe({
			next: entityDetails => (this.entityName = entityDetails?.title as string)
		});
	}

	loadBuildings() {
		this.buildingTotalItems$ = this.buildingWrapperService
			.getBuildingsCount(this.entityId as string, this.buildingPageConfig)
			.pipe(
				tap(count => (this.buildingTotalItems = count)),
				tap(count => {
					if (count !== this.buildingCount$.value) {
						this.buildingCount$.next(count);
					}
				})
			);

		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.buildingWrapperService
			.getBuildings(this.entityId as string, this.buildingPageConfig)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isBuildingLoading = true),
					finalize: () => (this.isBuildingLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.buildingList = response.items;
					if (this.buildingList.length) {
						if (!this.selectedBuilding) {
							this.setSelectedBuilding(this.buildingList[0]);
						}
						this.loadFloor();
					} else {
						this.isFloorLoading = false;
						this.floorList = [];
						this.setSelectedBuilding(null);
					}
				}
			});
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const buildingSearchText = setNullIfEmpty(searchText as string);
		this.buildingPageConfig.q.searches = {
			id: filterData.groupSelectSearch1.selectedItemId === "buildingId" ? buildingSearchText : null,
			title: filterData.groupSelectSearch1.selectedItemId === "buildingName" ? buildingSearchText : null
		};
		this.buildingPageConfig.page = 1;
		this.floorPageConfig.page = 1;
		this.loadBuildings();
	}

	loadFloor() {
		this.floorTotalItems$ = this.floorWrapperService
			.getBuildingFloorsCount(this.selectedBuilding?.idUlid as string, this.floorPageConfig)
			.pipe(tap(count => (this.floorTotalItems = count)));

		this.floorSubscription?.unsubscribe();
		this.floorSubscription = this.floorWrapperService
			.getBuildingFloors(this.selectedBuilding?.idUlid as string, this.floorPageConfig)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isFloorLoading = true),
					finalize: () => (this.isFloorLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.floorList = [...response.items];
				}
			});
	}

	buildingPageChanged(data: PageEvent) {
		this.setFilterPage(this.buildingPageConfig, data);
		this.loadBuildings();
	}

	floorPageChanged(data: PageEvent) {
		this.setFilterPage(this.floorPageConfig, data);
		this.loadFloor();
	}

	openBuildingModal(isEditMode: boolean, building: BuildingViewModel | null = null) {
		const dialogRef = this.matDialog.open(BuildingFormModalComponent, {
			width: MODAL_WIDTH,
			autoFocus: false,
			data: {
				isEditMode,
				id: this.entityId, // id of hospital / clinic
				selectedBuilding: building,
				buildingEntity: this.buildingEntity,
				entityTitle: this.entityName
			}
		});
		this.handleDialogClose(dialogRef);
	}

	openFloorModal(isEditMode: boolean, floor: FloorViewModel, index: number) {
		this.matDialog
			.open(FloorFormModalComponent, {
				width: MODAL_WIDTH,
				autoFocus: false,
				data: {
					isEditMode,
					id: this.entityId, // id of hospital / clinic
					selectedBuilding: this.selectedBuilding,
					selectedFloor: floor,
					buildingEntity: this.buildingEntity
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.loadFloor();
					}
				}
			});
	}

	onBuildingSelected(data: { rowData: BuildingViewModel; index: number }) {
		if (data.rowData.idUlid === this.selectedBuilding?.idUlid) {
			return;
		}
		this.setSelectedBuilding(data.rowData);
		this.floorPageConfig.page = 1;
		this.setBuildingRowClassFormatted();
		this.loadFloor();
	}

	buildingSortChanged(data: Sort) {
		this.setSortFields(this.buildingPageConfig, data);
		this.loadBuildings();
	}

	floorSortChanged(data: Sort) {
		this.setSortFields(this.floorPageConfig, data);
		this.loadFloor();
	}

	private setBuildingTableConfig() {
		this.buildingColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("Building ID", {}, "shared"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Building Name", {}, "shared"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Description", {}, "shared"),
				valueFieldPath: null,
				fieldId: "description",
				cellTemplate: this.descriptionTemplate,
				class: "align-center"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Note", {}, "shared"),
				valueFieldPath: null,
				fieldId: "note",
				cellTemplate: this.noteTemplate,
				class: "align-center"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.buildingActionTemplate,
				pinned: "right",
				class: "align-right",
				width: "90px"
			}
		];
		this.setBuildingRowClassFormatted();
	}

	private setBuildingRowClassFormatted() {
		this.buildingRowClassFormatter = {
			highlighted: (data: BuildingViewModel, index) => {
				return data.idUlid === this.selectedBuilding?.idUlid;
			}
		};
	}

	private setFloorTableConfig() {
		this.floorColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("Floor ID", {}, "shared"),
				valueFieldPath: ["floorId"],
				fieldId: "id",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Floor Name", {}, "shared"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Description", {}, "shared"),
				valueFieldPath: null,
				fieldId: "description",
				cellTemplate: this.descriptionTemplate,
				class: "align-center"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Note", {}, "shared"),
				valueFieldPath: null,
				fieldId: "note",
				cellTemplate: this.noteTemplate,
				class: "align-center"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.floorActionTemplate,
				pinned: "right",
				class: "align-right"
			}
		];
	}

	private handleDialogClose(dialogRef: MatDialogRef<any>) {
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (data) {
						this.loadBuildings();
					}
				}
			});
	}

	private setSelectedBuilding(building: BuildingViewModel | null) {
		this.selectedBuilding = building;
	}
}
