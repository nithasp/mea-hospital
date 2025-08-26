import { Observable, of, switchMap, tap } from "rxjs";
import { mergeAll } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { RoleViewModel } from "@shared/models/view/role.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { RoleWrapperService } from "@shared/services/local-services/wrapper/role-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-roles-list",
	templateUrl: "./roles-list.component.html",
	styleUrls: ["./roles-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class RolesListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("appRoleActionTemplate") appRoleActionTemplate!: TemplateRef<any>;
	@ViewChild("descriptionTemplate") descriptionTemplate: TemplateRef<any>;
	@ViewChild("noteTemplate") noteTemplate: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate: TemplateRef<any>;
	@ViewChild("accessCountTemplate") accessCountTemplate: TemplateRef<any>;
	@ViewChild("teamsTemplate") teamsTemplate: TemplateRef<any>;

	roleData: RoleViewModel[] = [];
	columns: ITableColumn<RoleViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	statusEnum = StatusEnum;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;

	isLoading = true;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.USER_MANAGEMENT_SETUP_APP_ROLE_LIST);
	filterConfig: Array<IFilterConfig> = [];

	pageConfig: ICommonFilters = {
		q: {
			filters: {
				status: true
			},
			searches: {},
			pageSize: 15
		},
		page: 1
	};

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private roleWrapperService: RoleWrapperService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private matDialog: MatDialog
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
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
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_ROLE as string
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
							id: "roleId",
							displayValue$: this.translocoService.selectTranslate("Role ID", {}, "userManagementSetup"),
							value: "Role ID"
						},
						{
							id: "roleName",
							displayValue$: this.translocoService.selectTranslate("Role Name", {}, "userManagementSetup"),
							value: "Role Name"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.getStatusType.bind(this),
					placeholder$: this.translocoService.selectTranslate("Status", {}, "userManagementSetup"),
					isPaginatedData: true,
					defaultValue: true
				} as IFilterAutoCompleteConfig
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.USER_MANAGEMENT_SETUP_APP_ROLE);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadAppRoleList();
		}
	}

	onAddNewAppRoleClick() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, { relativeTo: this.route });
	}

	onEditRoleClick(row: RoleViewModel) {
		this.navigateFromListingWithPageState(this.router, [row.roleUlid, "edit"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	onViewRoleClick(row: RoleViewModel) {
		this.navigateFromListingWithPageState(this.router, [row.roleUlid, "info"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	handleFilters(filterData: IFilterData) {
		this.pageConfig.q.filters = {
			status: filterData.autocompleteInput1 === null ? null : !!filterData.autocompleteInput1
		};
		const searchText = filterData.groupSelectSearch1.searchText;
		const roleSearchText = setNullIfEmpty(searchText as string);
		this.pageConfig.q.searches = {
			id: filterData.groupSelectSearch1.selectedItemId === "roleId" ? roleSearchText : null,
			title: filterData.groupSelectSearch1.selectedItemId === "roleName" ? roleSearchText : null
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadAppRoleList();
	}

	loadAppRoleList() {
		this.totalItems$ = this.roleWrapperService
			.getRoleCount(this.pageConfig)
			.pipe(tap(response => (this.totalItems = response)));

		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.roleWrapperService
			.getRoles(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					this.roleData = response.items;
					return of(
						this.roleWrapperService.getRoleOperationalAreaCount(response.items),
						this.roleWrapperService.getTeamsForRoles(response.items)
					);
				})
			)
			.pipe(mergeAll())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.roleData = response;
					this.changeDetectorRef.detectChanges();
				}
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadAppRoleList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadAppRoleList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Role Name", {}, "userManagementSetup"),
				valueFieldPath: ["roleName"],
				fieldId: "title",
				width: "28%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Role ID", {}, "userManagementSetup"),
				valueFieldPath: ["roleId"],
				fieldId: "id",
				width: "15%",
				sortable: true
			},

			{
				columnLabel: this.translocoService.selectTranslate("Start Date", {}, "userManagementSetup"),
				valueFieldPath: ["startDate"],
				fieldId: "startDate",
				width: "15%",
				type: "date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("End Date", {}, "userManagementSetup"),
				valueFieldPath: ["endDate"],
				fieldId: "endDate",
				width: "15%",
				type: "date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Team(s)", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "teams",
				cellTemplate: this.teamsTemplate,
				width: "22%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Access", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "access",
				width: "50px",
				cellTemplate: this.accessCountTemplate,
				class: "align-center"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Description", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "description",
				width: "50px",
				cellTemplate: this.descriptionTemplate,
				class: "align-center"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Note", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "note",
				width: "50px",
				cellTemplate: this.noteTemplate,
				class: "align-center"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "status",
				width: "100px",
				cellTemplate: this.statusTemplate,
				class: "align-start"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.appRoleActionTemplate,
				pinned: "right"
			}
		];
	}
}
