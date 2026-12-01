import { Observable, of, tap } from "rxjs";
import { mergeAll, switchMap } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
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
import { TeamViewModel } from "@shared/models/view/team.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-teams",
	templateUrl: "./teams-list.component.html",
	styleUrls: ["./teams-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class TeamsListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("teamActionTemplate") teamActionTemplate!: TemplateRef<any>;
	@ViewChild("descriptionTemplate") descriptionTemplate: TemplateRef<any>;
	@ViewChild("noteTemplate") noteTemplate: TemplateRef<any>;
	@ViewChild("userCountTemplate") userCountTemplate: TemplateRef<any>;
	@ViewChild("roleCountTemplates") roleCountTemplates: TemplateRef<any>;

	hasWriteAccess = false;

	columns: ITableColumn<TeamViewModel>[] = [];

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;

	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.USER_MANAGEMENT_SETUP_TEAM_LIST);
	filterConfig: Array<IFilterConfig> = [];

	isLoading = true;
	totalItems$: Observable<number>;
	teamListData: TeamViewModel[] = [];
	totalItems: number = 0;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: 15
		},
		page: 1
	};

	constructor(
		private authenticationService: AuthenticationService,
		private teamWrapperService: TeamWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private clinicWrapperService: ClinicWrapperService,
		private cd: ChangeDetectorRef,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	hospitalsListDropdown = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	clinicListDropdown = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.clinicWrapperService.getAllClinicsForAutoComplete(pageConfig);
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

	handleFilters(filterData: IFilterData) {
		const teamSearchText = setNullIfEmpty(filterData.groupSelectSearch1.searchText as string);
		this.pageConfig = {
			...this.pageConfig,
			q: {
				...this.pageConfig.q,
				filters: {
					...this.pageConfig.q.filters,
					msoIdUlid: (filterData.autocompleteInput3 as string) || (filterData.autocompleteInput4 as string)
				},
				searches: {
					...this.pageConfig.q.searches,
					id: filterData.groupSelectSearch1?.selectedItemId === "teamId" ? teamSearchText : null,
					title: filterData.groupSelectSearch1?.selectedItemId === "teamName" ? teamSearchText : null
				}
			}
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadTeamsList();
	}

	loadTeamsList() {
		this.totalItems$ = this.teamWrapperService
			.getTeamCount(this.pageConfig)
			.pipe(tap(response => (this.totalItems = response)));

		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.teamWrapperService
			.getAllTeam(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					this.teamListData = [...response.items];
					let obs$: Observable<Array<TeamViewModel>>[] = [
						this.teamWrapperService.getTeamHospitalName(response.items),
						this.teamWrapperService.getTeamClinicName(response.items),
						this.teamWrapperService.getUserCountInTeam(response.items),
						this.teamWrapperService.getRolesAssociatedWithTeam(response.items)
					];
					return of(...obs$);
				})
			)
			.pipe(mergeAll(), this.pickUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: value => {
					this.teamListData = [...value];
					this.cd.detectChanges();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadTeamsList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadTeamsList();
	}

	onActionButton(team: TeamViewModel | null = null, index: number, isEditMode = true) {
		this.navigateFromListingWithPageState(
			this.router,
			isEditMode ? [team?.idUlid, "edit"] : [team?.idUlid, "view"],
			this.pageConfig.page,
			{
				relativeTo: this.activatedRoute
			}
		);
	}

	onAddTeam() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, {
			relativeTo: this.activatedRoute
		});
	}

	private checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].TEAM as string
		);
	}

	private setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [
						{
							id: "teamId",
							displayValue$: this.translocoService.selectTranslate("Team ID", {}, "userManagementSetup"),
							value: "Team ID"
						},
						{
							id: "teamName",
							displayValue$: this.translocoService.selectTranslate("Team Name", {}, "userManagementSetup"),
							value: "Team Name"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT3,
				type: "autocomplete",
				disabledOn: FilterEnum.AUTOCOMPLETE_INPUT4,
				config: {
					dataObs$: this.hospitalsListDropdown.bind(this),
					placeholder$: this.translocoService.selectTranslate("Hospital", {}, "userManagementSetup"),
					isPaginatedData: true
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT4,
				type: "autocomplete",
				disabledOn: FilterEnum.AUTOCOMPLETE_INPUT3,
				config: {
					dataObs$: this.clinicListDropdown.bind(this),
					placeholder$: this.translocoService.selectTranslate("Clinic", {}, "userManagementSetup"),
					isPaginatedData: true
				} as IFilterAutoCompleteConfig
			}
		];
	}

	private checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.USER_MANAGEMENT_SETUP_TEAM);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadTeamsList();
		}
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Team Name", {}, "userManagementSetup"),
				valueFieldPath: ["teamName"],
				fieldId: "title",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Team ID", {}, "userManagementSetup"),
				valueFieldPath: ["teamID"],
				fieldId: "id",
				width: "15%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Institution Type", {}, "userManagementSetup"),
				valueFieldPath: ["msoTypeValue"],
				fieldId: "institutionType",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Institution", {}, "userManagementSetup"),
				valueFieldPath: ["entityName"],
				fieldId: "entityName",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Role(s)", {}, "userManagementSetup"),
				valueFieldPath: ["roleChips"],
				fieldId: "roleChips",
				cellTemplate: this.roleCountTemplates,
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Users", {}, "userManagementSetup"),
				valueFieldPath: ["userCount"],
				fieldId: "userCount",
				cellTemplate: this.userCountTemplate,
				width: "50px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Description", {}, "userManagementSetup"),
				valueFieldPath: ["description"],
				fieldId: "description",
				width: "50px",
				cellTemplate: this.descriptionTemplate,
				class: "align-center"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Note", {}, "userManagementSetup"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "50px",
				cellTemplate: this.noteTemplate,
				class: "align-center"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.teamActionTemplate,
				pinned: "right"
			}
		];
	}
}
