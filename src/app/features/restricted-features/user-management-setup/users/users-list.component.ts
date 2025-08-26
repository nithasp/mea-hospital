import { EMPTY, Observable, of, switchMap, tap } from "rxjs";
import { mergeAll } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ResetPasswordDialogComponent } from "@shared/components/feature/reset-password-dialog/reset-password-dialog.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { MODAL_WIDTH_XS, TABLE_LOAD_DELAY } from "@shared/constants/utility";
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
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-users-list",
	templateUrl: "./users-list.component.html",
	styleUrls: ["./users-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class UsersListComponent extends BaseComponent implements OnInit, AfterViewInit {
	/* Reference variables */
	@ViewChild("userAvatarTemplate") userAvatarTemplate!: TemplateRef<any>;
	@ViewChild("userNameTemplate") userNameTemplate!: TemplateRef<any>;
	@ViewChild("userViewTemplate") userViewTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("teamsTemplate") teamsTemplate!: TemplateRef<any>;
	@ViewChild("institutionTemplate") institutionTemplate!: TemplateRef<any>;
	@ViewChild("accessCountTemplate") accessCountTemplate: TemplateRef<any>;
	@ViewChild("userActionTemplate") userActionTemplate: TemplateRef<any>;

	appUserData: AppUserViewModel[] = [];
	columns: ITableColumn<AppUserViewModel>[] = [];
	statusEnum = StatusEnum;
	totalItems$: Observable<number>;
	totalItems: number = 0;
	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;
	isLoading = true;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.USER_MANAGEMENT_SETUP_APP_USER_LIST);
	filterConfig: Array<IFilterConfig> = [];
	pageConfig: ICommonFilters = {
		q: {
			filters: { isStaffOnly: true, status: true },
			searches: {},
			pageSize: 15
		},
		page: 1
	};

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private translocoService: TranslocoService,
		private appUserWrapperService: AppUserWrapperService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private teamWrapperService: TeamWrapperService,
		private matDialog: MatDialog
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

	getAccessCount = (pageConfig: ICommonFilters, search: string): Observable<Array<AutoCompleteOption<any>>> => {
		return EMPTY;
	};

	getInstitution = (pageConfig: ICommonFilters, search: string): Observable<Array<AutoCompleteOption<any>>> => {
		return EMPTY;
	};

	getTeams = (pageConfig: ICommonFilters, search: string) => {
		return this.teamWrapperService.getAllTeamAutoComplete(pageConfig);
	};

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_USERS as string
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
							id: "staffName",
							displayValue$: this.translocoService.selectTranslate("Staff Name", {}, "userManagementSetup"),
							value: "Staff Name"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.GROUP_SELECT_SEARCH2,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [
						{
							id: "staffId",
							displayValue$: this.translocoService.selectTranslate("Staff ID", {}, "userManagementSetup"),
							value: "Staff ID"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.getInstitution.bind(this),
					placeholder$: this.translocoService.selectTranslate("Institution", {}, "userManagementSetup"),
					searchable: false
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT2,
				type: "autocomplete",
				config: {
					dataObs$: this.getTeams.bind(this),
					placeholder$: this.translocoService.selectTranslate("Team(s)", {}, "userManagementSetup"),
					searchable: false,
					isPaginatedData: true
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT3,
				type: "autocomplete",
				config: {
					dataObs$: this.getAccessCount.bind(this),
					placeholder$: this.translocoService.selectTranslate("Access", {}, "userManagementSetup"),
					searchable: false
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT4,
				type: "autocomplete",
				config: {
					dataObs$: this.getStatusType.bind(this),
					placeholder$: this.translocoService.selectTranslate("Status", {}, "userManagementSetup"),
					searchable: false,
					defaultValue: true
				} as IFilterAutoCompleteConfig
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.USER_MANAGEMENT_SETUP_APP_USER);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadAppUserList();
		}
	}

	onAddNewUser() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, { relativeTo: this.route });
	}

	onViewUserClick(row: any) {
		this.navigateFromListingWithPageState(this.router, [row.idUlid, "info"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	handleFilters(filterData: IFilterData) {
		const searchText1 = filterData.groupSelectSearch1.searchText;
		const userSearchListName = setNullIfEmpty(searchText1 as string);
		const searchText2 = filterData.groupSelectSearch2.searchText;
		const userSearchListId = setNullIfEmpty(searchText2 as string);
		this.pageConfig = {
			...this.pageConfig,
			q: {
				...this.pageConfig.q,
				filters: {
					...this.pageConfig.q.filters,
					isStaffOnly: true,
					status: filterData.autocompleteInput4 as boolean,
					teamIds: filterData.autocompleteInput2 ? [filterData.autocompleteInput2 as string] : []
				},
				searches: {
					...this.pageConfig.q.searches,
					title: filterData.groupSelectSearch1.selectedItemId === "staffName" ? userSearchListName : null,
					id: filterData.groupSelectSearch2.selectedItemId === "staffId" ? userSearchListId : null
				}
			}
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadAppUserList();
	}

	loadAppUserList = () => {
		this.totalItems$ = this.appUserWrapperService
			.getAllUsersCount(this.pageConfig)
			.pipe(tap(response => (this.totalItems = response)));

		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.appUserWrapperService
			.getAllUsers(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(appUser => {
					this.appUserData = appUser.items;
					return of(this.appUserWrapperService.getUserOperationalAreaCount(appUser.items));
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
				next: appUser => {
					this.appUserData = appUser;
				}
			});
	};

	pageChanged(data: PageEvent) {
		if (data.pageSize !== this.pageConfig.q.pageSize) {
			this.pageConfig.page = 1;
		} else {
			this.pageConfig.page = data.pageIndex + 1;
		}
		this.pageConfig.q.pageSize = data.pageSize;
		this.loadAppUserList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadAppUserList();
	}

	onPasswordResetAction(userDetails: AppUserViewModel, index: number) {
		const dialogRef = this.matDialog.open(ResetPasswordDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_XS,
			panelClass: "reset-password-overflow",
			data: {
				userDetails: userDetails,
				isPasswordReset: true
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						const message = this.translocoService.translate("Password Reset Successfully", {}, "userManagementSetup");
						this.utilityService.showSnackBarCloseLabel(message);
					}
				}
			});
	}

	onDisableUserAction(userDetails: AppUserViewModel, index: number) {
		this.appUserWrapperService
			.disableUser(userDetails.idUlid)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("App User deleted successfully", {}, "userManagementSetup");
					this.utilityService.showSnackBarCloseLabel(message);
					this.loadAppUserList();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "avatar",
				width: "5%",
				cellTemplate: this.userAvatarTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Staff Name", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "title",
				cellTemplate: this.userNameTemplate,
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Staff ID", {}, "userManagementSetup"),
				valueFieldPath: ["staffId"],
				fieldId: "id",
				width: "15%",
				sortable: true
			},

			{
				columnLabel: this.translocoService.selectTranslate("Institution", {}, "userManagementSetup"),
				valueFieldPath: ["institutionChips"],
				fieldId: "institution",
				cellTemplate: this.institutionTemplate,
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Team(s)", {}, "userManagementSetup"),
				valueFieldPath: ["teamsChips"],
				fieldId: "teamsChips",
				cellTemplate: this.teamsTemplate,
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Online Status", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "onlineStatus",
				cellTemplate: this.teamsTemplate,
				width: "20%"
			},
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Access", {}, "userManagementSetup"),
			// 	valueFieldPath: null,
			// 	fieldId: "access",
			// 	cellTemplate: this.accessCountTemplate,
			// 	class: "align-center"
			// },
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "status",
				cellTemplate: this.statusTemplate,
				width: "100px"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "view",
				cellTemplate: this.userViewTemplate,
				pinned: "right",
				class: "align-right",
				width: "50px"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.userActionTemplate,
				pinned: "right",
				class: "align-right",
				width: "50px"
			}
		];
	}
}
