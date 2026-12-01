import { forkJoin, Observable, of, switchMap, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { SocketDomainEnum } from "@shared/enums/socket-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { getStaffBulkImportEndpoint } from "@shared/functions/bulk-import.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, isNullOrUndefined, setNullIfEmpty } from "@shared/functions/utility.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { StaffListViewModel } from "@shared/models/view/staff.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-staff-management-list",
	templateUrl: "./staff-management-list.component.html",
	styleUrls: ["./staff-management-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffManagementListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("staffAvatarTemplate") staffAvatarTemplate!: TemplateRef<any>;
	@ViewChild("staffNameTemplate") staffNameTemplate!: TemplateRef<any>;
	@ViewChild("genderAgeTemplate") genderAgeTemplate!: TemplateRef<any>;
	@ViewChild("registration") registrationTemplate!: TemplateRef<any>;
	@ViewChild("position") positionTemplate!: TemplateRef<any>;
	@ViewChild("degree") degreeTemplate!: TemplateRef<any>;
	@ViewChild("empStartEndDateTemplate")
	empStartEndDateTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("idCardTemplate") idCardTemplate!: TemplateRef<any>;
	@ViewChild("staffActionTemplate") staffActionTemplate!: TemplateRef<any>;

	isMedicalParty = false;
	organizationId: string;

	staffData: StaffListViewModel[] = [];
	columns: ITableColumn<StaffListViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	staffType: StaffTypeEnum;
	listingTile: ListingTileEnum;
	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	socketDomainEnum = SocketDomainEnum;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;

	isFilterEmpty: boolean = true;

	statusEnum = StatusEnum;

	//filter values
	medicalPartyTypeId: number;
	nonMedicalPartyTypeId: number;
	staffTypeId: number;
	staffBulkImportUrl: string = "";

	isLoading = true;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.ORGANIZATION_STAFF);
	filterConfig: Array<IFilterConfig> = [];
	pageConfig: ICommonFilters = {
		q: {
			filters: { status: true },
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private companyHttpService: CompanyHttpService,
		private translocoService: TranslocoService,
		private autocompleteWrapperService: AutocompleteService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private matDialog: MatDialog,
		private masterDataService: MasterDataService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	getPosition = (pageConfig: ICommonFilters, search: string) => {
		if (this.isMedicalParty) {
			pageConfig.q.filters = {
				medicalPartyType: this.staffTypeId,
				orgStaffType: this.medicalPartyTypeId
			};
		} else {
			pageConfig.q.filters = {
				nonMedicalPartyType: this.staffTypeId,
				orgStaffType: this.medicalPartyTypeId
			};
		}
		return this.staffWrapperService.getPosition(this.organizationId, pageConfig);
	};

	getStatusType = (pageConfig: ICommonFilters, search: string): Observable<Array<AutoCompleteOption<any>>> => {
		return of([
			{
				id: true,
				displayValue$: this.translocoService.selectTranslate("Active", {}, "shared"),
				data: null,
				value: "Active"
			},
			{
				id: false,
				displayValue$: this.translocoService.selectTranslate("Inactive", {}, "shared"),
				data: null,
				value: "Inactive"
			}
		]);
	};

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
		this.handleRouteData();
		this.checkPermissions();
		this.checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
		this.changeDetectorRef.detectChanges();
	}

	handleRouteData() {
		this.staffType = this.route.snapshot.data["staffType"] as StaffTypeEnum;
		this.isMedicalParty = this.staffWrapperService.isMedicalParty(this.staffType);
		this.listingTile = this.route.snapshot.data["listingTile"] as ListingTileEnum;
	}

	setFilterConfig() {
		const { value, displayValue$ } = this.getGroupedFilterLabel();
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [
						{ id: "staffFullName", value, displayValue$ },
						{
							id: "id",
							displayValue$: this.translocoService.selectTranslate("Staff ID", {}, "shared"),
							value: "Staff ID"
						},
						{
							id: "idCardNumber",
							displayValue$: this.translocoService.selectTranslate("ID Card Number", {}, "shared"),
							value: "ID Card Number"
						},
						{
							id: "registration",
							displayValue$: this.translocoService.selectTranslate("Registration #", {}, "shared"),
							value: "Registration #"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.getPosition.bind(this),
					placeholder$: this.translocoService.selectTranslate("Position", {}, "shared"),
					isPaginatedData: true
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT2,
				type: "autocomplete",
				config: {
					dataObs$: this.getStatusType.bind(this),
					placeholder$: this.translocoService.selectTranslate("Status", {}, "shared"),
					isPaginatedData: true,
					defaultValue: true
				} as IFilterAutoCompleteConfig
			}
		];
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const text = setNullIfEmpty(searchText as string);
		this.pageConfig.q.searches = {
			staffFullName: filterData.groupSelectSearch1.selectedItemId === "staffFullName" ? (text as string) : null,
			staffId: filterData.groupSelectSearch1.selectedItemId === "id" ? (text as string) : null,
			idCardNumber: filterData.groupSelectSearch1.selectedItemId === "idCardNumber" ? (text as string) : null,
			registration: filterData.groupSelectSearch1.selectedItemId === "registration" ? (text as string) : null
		};
		if (this.pageConfig.q.filters) {
			this.pageConfig.q.filters.position = filterData.autocompleteInput1 as number;
			this.pageConfig.q.filters.status = isNullOrUndefined(filterData.autocompleteInput2)
				? null
				: !!filterData.autocompleteInput2;
		}
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadStaffList();
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(this.route.snapshot.data["writeAccessKey"]);
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTile);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadStaffList();
		}
	}

	onAddNewClick() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, { relativeTo: this.route });
	}

	onViewClick(row: StaffListViewModel) {
		this.navigateFromListingWithPageState(this.router, ["view", row.idUlid], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	loadStaffList() {
		let obs$: Observable<IPageableData<StaffListViewModel>>;
		if (this.pageConfig.q.filters?.organizationIdUlid) {
			this.totalItems$ = this.staffWrapperService
				.getOrganizationStaffCount(this.organizationId, this.pageConfig)
				.pipe(tap(count => (this.totalItems = count)));
			obs$ = this.staffWrapperService.getOrganizationStaffs(this.organizationId, this.pageConfig);
		} else {
			obs$ = this.companyWrapperService.getFirstCompanyDetails().pipe(
				switchMap(response => {
					this.organizationId = response.idUlid;
					this.setStaffBulkImportUrl();
					this.changeDetectorRef.detectChanges();
					if (this.pageConfig.q.filters) {
						this.pageConfig.q.filters.organizationIdUlid = response.idUlid;
					}

					const getMasterType$ = this.masterDataService.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE);
					const getStaffType$ = this.staffWrapperService.getStaffType(this.isMedicalParty, this.staffType);

					return forkJoin([getMasterType$, getStaffType$]);
				}),
				switchMap(([masterType, staffType]) => {
					if (this.pageConfig.q.filters) {
						if (this.isMedicalParty) {
							this.pageConfig.q.filters.medicalPartyType = staffType?.idInt;
						} else {
							this.pageConfig.q.filters.nonMedicalPartyType = staffType?.idInt;
						}
					}
					const type = this.isMedicalParty ? OrganizationStaffTypeEnum.MEDICAL : OrganizationStaffTypeEnum.NON_MEDICAL;
					this.medicalPartyTypeId = masterType.items?.find(item => item.label === type)?.idInt as number;
					this.staffTypeId = staffType?.idInt as number;
					this.setFilterConfig();
					this.totalItems$ = this.staffWrapperService
						.getOrganizationStaffCount(this.organizationId, this.pageConfig)
						.pipe(tap(count => (this.totalItems = count)));
					return this.staffWrapperService.getOrganizationStaffs(this.organizationId, this.pageConfig);
				})
			);
		}

		this.unsubscribeSubscriptionList();
		this.subscriptionList = obs$
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.staffData = response.items;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadStaffList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadStaffList();
	}

	private setStaffBulkImportUrl() {
		this.staffBulkImportUrl = getStaffBulkImportEndpoint(this.organizationId);
	}

	private getNameColumnLabel(): string {
		switch (this.staffType) {
			case StaffTypeEnum.DOCTOR:
				return "Doctor Name";
			case StaffTypeEnum.NURSE:
				return "Nurse Name";
			case StaffTypeEnum.OTHER:
			case StaffTypeEnum.OTHER_MEDICAL_STAFF:
			case StaffTypeEnum.NON_MEDICAL_STAFF:
				return "Staff Name";
		}
	}

	private getGroupedFilterLabel(): { value: string; displayValue$: Observable<string> } {
		switch (this.staffType) {
			case StaffTypeEnum.DOCTOR:
				return {
					value: "Doctor Name",
					displayValue$: this.translocoService.selectTranslate("Doctor Name", {}, "shared")
				};
			case StaffTypeEnum.NURSE:
				return {
					value: "Nurse Name",
					displayValue$: this.translocoService.selectTranslate("Nurse Name", {}, "shared")
				};
			case StaffTypeEnum.OTHER:
			case StaffTypeEnum.OTHER_MEDICAL_STAFF:
			case StaffTypeEnum.NON_MEDICAL_STAFF:
				return {
					value: "Staff Name",
					displayValue$: this.translocoService.selectTranslate("Staff Name", {}, "shared")
				};
		}
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "avatar",
				width: "5%",
				cellTemplate: this.staffAvatarTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate(this.getNameColumnLabel(), {}, "shared"),
				valueFieldPath: null,
				cellTemplate: this.staffNameTemplate,
				fieldId: "name",
				sortable: true,
				width: "18%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Staff ID", {}, "shared"),
				valueFieldPath: ["staffId"],
				fieldId: "staffId",
				sortable: true,
				width: "11%"
			},
			{
				multiColumnLabel: this.translocoService.selectTranslate(["Sex", "Age"], {}, "shared"),
				valueFieldPath: null,
				fieldId: "genderAge",
				cellTemplate: this.genderAgeTemplate,
				width: "7%"
			},
			{
				multiColumnLabel: this.translocoService.selectTranslate(["ID Card Number", "ID Card Type"], {}, "shared"),
				valueFieldPath: null,
				fieldId: "idCard",
				width: "11%",
				cellTemplate: this.idCardTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Registration #", {}, "shared"),
				valueFieldPath: null,
				fieldId: "registrationNo",
				width: "13%",
				cellTemplate: this.registrationTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Position", {}, "shared"),
				valueFieldPath: null,
				fieldId: "position",
				width: "11%",
				cellTemplate: this.positionTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Degree", {}, "shared"),
				valueFieldPath: null,
				fieldId: "Degree",
				width: "13%",
				cellTemplate: this.degreeTemplate
			},
			{
				multiColumnLabel: this.translocoService.selectTranslate(["Emp. Start Date", "Emp. End Date"], {}, "shared"),
				valueFieldPath: null,
				fieldId: "empStartEndDate",
				width: "11%",
				cellTemplate: this.empStartEndDateTemplate
			},
/* 			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "shared"),
				valueFieldPath: null,
				fieldId: "status",
				width: "100px",
				cellTemplate: this.statusTemplate
			}, */
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.staffActionTemplate,
				pinned: "right"
			}
		];
	}
}
