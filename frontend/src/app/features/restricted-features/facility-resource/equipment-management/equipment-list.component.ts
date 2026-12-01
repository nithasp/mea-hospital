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
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { EquipmentPayload } from "@shared/models/payload/equipment.payload";
import { EquipmentViewModel } from "@shared/models/view/equipment.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { EquipmentWrapperService } from "@shared/services/local-services/wrapper/equipment-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-equipment-list",
	templateUrl: "./equipment-list.component.html",
	styleUrls: ["./equipment-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class EquipmentListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("serviceStatusTemplate") serviceStatusTemplate!: TemplateRef<any>;
	@ViewChild("warrantyStatusTemplate") warrantyStatusTemplate!: TemplateRef<any>;
	@ViewChild("maintenanceTemplate") maintenanceTemplate!: TemplateRef<any>;
	@ViewChild("warrantyTemplate") warrantyTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	equipmentData: EquipmentViewModel[] = [];
	columns: ITableColumn<EquipmentViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = true;
	hasWriteAccess = false;
	currencySymbol = CURRENCY_SYMBOL;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.FACILITY_RESOURCE_EQUIPMENT);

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
		private equipmentWrapperService: EquipmentWrapperService,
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
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.facilityResource].EQUIPMENT_MANAGEMENT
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
							id: "equipmentId",
							displayValue$: this.translocoService.selectTranslate("Equipment ID", {}, "facilityResource"),
							value: "Equipment ID"
						},
						{
							id: "equipmentName",
							displayValue$: this.translocoService.selectTranslate("Equipment Name", {}, "facilityResource"),
							value: "Equipment Name"
						},
						{
							id: "manufacturer",
							displayValue$: this.translocoService.selectTranslate("Manufacturer Name", {}, "facilityResource"),
							value: "Manufacturer Name"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.FACILITY_RESOURCE_EQUIPMENT);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadEquipmentList();
		}
	}

	onAddNewEquipmentClick() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, { relativeTo: this.route });
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const equipmentSearchText = setNullIfEmpty(searchText as string);
		this.pageConfig.q.searches = {
			id: filterData.groupSelectSearch1.selectedItemId === "equipmentId" ? equipmentSearchText : null,
			title: filterData.groupSelectSearch1.selectedItemId === "equipmentName" ? equipmentSearchText : null,
			manufacturer: filterData.groupSelectSearch1.selectedItemId === "manufacturer" ? equipmentSearchText : null
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadEquipmentList();
	}

	loadEquipmentList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(
				tap(response => {
					const equipmentTypeId = response.items.filter(value => value.label === FacilityResourceTypesEnum.EQUIPMENT)[0]
						.idInt;
					this.pageConfig.q.filters = {
						...this.pageConfig.q.filters,
						facilityResourceType: equipmentTypeId as number,
						status: true
					};
					this.totalItems$ = this.masterDataService
						.getFacilityResourceCount(this.pageConfig)
						.pipe(tap(count => (this.totalItems = count)));
				}),
				switchMap(response => {
					return this.equipmentWrapperService.getAllEquipments(this.pageConfig);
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
				next: equipmentData => {
					this.equipmentData = equipmentData.items;
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadEquipmentList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadEquipmentList();
	}

	openEquipmentModal(isEditMode: boolean, equipment: EquipmentViewModel | null = null) {
		this.navigateFromListingWithPageState(this.router, [equipment?.idUlid, "edit"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	onViewEquipment(equipment: EquipmentViewModel) {
		this.navigateFromListingWithPageState(this.router, [equipment?.idUlid, "info"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	openDeleteModal(equipment: EquipmentViewModel) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate(
						"Once deleted, the equipment will become inactive and will be detached from linked stations and room automatically. Are you sure you want to delete this equipment?",
						{},
						"shared"
					),
					title: this.translocoService.selectTranslate("Delete Equipment", {}, "shared"),
					deleteActionCallback: () => this.deleteEquipment(equipment.idUlid),
					successMsg: this.translocoService.translate("Equipment detached successfully", {}, "facilityResource")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.updateData(equipment.idUlid);
					}
				}
			});
	}

	deleteEquipment = (equipmentIdUlid: string) => {
		return this.equipmentWrapperService.detachEquipment(equipmentIdUlid as string, {}, {} as EquipmentPayload);
	};

	updateData(equipmentId: string) {
		let data = [...this.equipmentData];
		data = data.filter(value => value.idUlid !== equipmentId);
		this.equipmentData = [...data];
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Equipment Name", {}, "facilityResource"),
				valueFieldPath: ["equipmentName"],
				fieldId: "title",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Equipment ID", {}, "facilityResource"),
				valueFieldPath: ["equipmentId"],
				fieldId: "id",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Manufacturer Name", {}, "facilityResource"),
				valueFieldPath: ["manufacturerName"],
				fieldId: "manufacturer",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Equipment Type", {}, "facilityResource"),
				valueFieldPath: ["typeLabel"],
				fieldId: "type",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Serial #", {}, "facilityResource"),
				valueFieldPath: ["serialNo"],
				fieldId: "serialNo",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Purchase Date", {}, "facilityResource"),
				valueFieldPath: ["purchaseDate"],
				fieldId: "implementDate",
				width: "15%",
				type: "date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Assigned Room/Station", {}, "facilityResource"),
				valueFieldPath: ["assignedToEntity"],
				fieldId: "assignedRoom",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Equipment Status", {}, "facilityResource"),
				valueFieldPath: null,
				fieldId: "status",
				width: "130px",
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Service Status", {}, "facilityResource"),
				valueFieldPath: null,
				fieldId: "serviceStatus",
				width: "155px",
				cellTemplate: this.serviceStatusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Warranty Status", {}, "facilityResource"),
				valueFieldPath: null,
				fieldId: "warrantyStatus",
				width: "110px",
				cellTemplate: this.warrantyStatusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Maintenance", {}, "facilityResource"),
				valueFieldPath: null,
				fieldId: "maintenance",
				width: "75px",
				cellTemplate: this.maintenanceTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Warranty", {}, "facilityResource"),
				valueFieldPath: null,
				fieldId: "warranty",
				width: "55px",
				cellTemplate: this.warrantyTemplate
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
