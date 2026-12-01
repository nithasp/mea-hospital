import { Observable, of } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import {
	CatalogPricesHttpService,
	FilterParams
} from "@shared/services/local-services/http/catalog-prices-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-meal-list",
	templateUrl: "./meal-list.component.html",
	styleUrls: ["./meal-list.component.scss"]
})
export class MealListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("contentsActionTemplate") contentsActionTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("categoryTemplate") categoryTemplate: TemplateRef<any>;
	listingTileEnum = ListingTileEnum;

	constructor(
		private authenticationService: AuthenticationService,
		private translocoService: TranslocoService,
		private autocompleteService: AutocompleteService,
		private changeDetectorRef: ChangeDetectorRef,
		private utilityService: UtilityService,
		private APIService: CatalogPricesHttpService
	) {
		super();
	}

	isLoading = true;
	hasWriteAccess = false;
	isFilterEmpty: boolean = true;
	statusEnum = StatusEnum;
	columns: any[] = [];
	ContentsData: any[] = [];
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	totalItems$: Observable<number>;
	totalItems: number = 0;

	filterConfig: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	sortDiraction: any = "ASC";
	sortField: any;
	searchQuery: any;
	searchStatus: string = "active";

	ngOnInit(): void {
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER
		);
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadContentList();
		}, TABLE_LOAD_DELAY);
	}

	getStatusType = (pageConfig: ICommonFilters, search: string): Observable<Array<AutoCompleteOption<any>>> => {
		return of([
			{
				id: true,
				displayValue$: this.translocoService.selectTranslate("Active", {}, "userManagementSetup"),
				data: null,
				value: "Active"
			},
			{
				id: false,
				displayValue$: this.translocoService.selectTranslate("Inactive", {}, "userManagementSetup"),
				data: null,
				value: "Inactive"
			}
		]);
	};

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("itemId", {}, "tableCategory"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "5%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("itemName", {}, "tableCategory"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "tableCategory"),
				valueFieldPath: ["category"],
				fieldId: "category",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("subCategory", {}, "tableCategory"),
				valueFieldPath: ["sub_category"],
				fieldId: "sub_category",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("startDate", {}, "tableCategory"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("endDate", {}, "tableCategory"),
				valueFieldPath: ["end_date"],
				fieldId: "end_date",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("price", {}, "tableCategory"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "5%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "tableCategory"),
				valueFieldPath: ["status"],
				fieldId: "status",
				width: "10%",
				sortable: true,
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("createdAt", {}, "tableCategory"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("updatedAt", {}, "tableCategory"),
				valueFieldPath: ["updated_at"],
				fieldId: "updated_at",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "10%",
				cellTemplate: this.contentsActionTemplate,
				pinned: "right"
			}
		];
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadContentList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.sortField = data.active;
		this.sortDiraction = data.direction.toUpperCase();
		this.loadContentList();
	}

	loadContentList() {
		// TODO:: modify filters and pagination
		this.isLoading = true;
		this.unsubscribeSubscriptionList();

		const filters: FilterParams = {
			page: this.pageConfig.page || 1,
			pageSize: this.pageConfig.q.pageSize || DEFAULT_PAGE_SIZE,
			includes: "category",
			field: this.sortField,
			direction: this.sortDiraction,
			search: this.searchQuery,
			status: this.searchStatus
		};

		this.APIService.getMealItems(filters).pipe(this.pickFirstOrUntil()).subscribe({
			next:(response: any) => {
				console.log("response", response);
				if (response.items && response.items.length > 0) {
					this.ContentsData = response.items;
					this.totalItems = response.meta.totalItems;
				} else {
					this.ContentsData = [];
					this.totalItems = 0;
				}
				this.isLoading = false;
			},
			error:(error: any) => {
				console.error("Failed to fetch content items:", error);
				this.isLoading = false;
			}
  });
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CATALOG_PRICE_LIST_PHAMACY);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadContentList();
		}
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const userSearchText = setNullIfEmpty(searchText as string);
		let status = filterData.autocompleteInput4;
		if (status !== null) {
			status = status ? "active" : "inactive";
		}
		this.searchStatus = status;
		this.pageConfig = {
			...this.pageConfig,
			q: {
				...this.pageConfig.q,
				filters: {
					...this.pageConfig.q.filters
				},
				searches: {
					...this.pageConfig.q.searches,
					name: filterData.groupSelectSearch1.selectedItemId === "itemName" ? userSearchText : null
				}
			}
		};

		this.searchQuery = this.pageConfig.q.searches?.name;
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadContentList();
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
							id: "itemName",
							displayValue$: this.translocoService.selectTranslate("itemName", {}, "tableCategory"),
							value: "itemName"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT4,
				type: "autocomplete",
				config: {
					dataObs$: this.getStatusType.bind(this),
					placeholder$: this.translocoService.selectTranslate("Status", {}, "tableCategory"),
					searchable: false,
					defaultValue: true
				} as IFilterAutoCompleteConfig
			}
		];
	}
}
