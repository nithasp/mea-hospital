import { Observable, of, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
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
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-clinic-list",
	templateUrl: "./clinic-list.component.html",
	styleUrls: ["./clinic-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class ClinicListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("clinicActionTemplate") clinicActionTemplate!: TemplateRef<any>;
	@ViewChild("stateCityTemplate") stateCityTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	clinicData: ClinicViewModel[] = [];
	columns: ITableColumn<ClinicViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = true;
	hasWriteAccess = false;
  statusEnum = StatusEnum;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_CLINIC_LIST);

	masterDataEnum = MasterDataEnum;

	pageConfig: ICommonFilters = {
		q: {
			filters: {
        status: true
      },
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private clinicWrapperService: ClinicWrapperService,
		private hospitalClinicStateService: HospitalClinicStateService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private translocoService: TranslocoService
	) {
		super();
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
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC!);
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

  getStatusType = (pageConfig: ICommonFilters, search: string): Observable<Array<AutoCompleteOption<any>>> => {
		return of([
			{
				id: true,
				displayValue$: this.translocoService.selectTranslate("Active", {}, "corpSetup"),
				data: null,
				value: "Active"
			},
			{
				id: false,
				displayValue$: this.translocoService.selectTranslate("Inactive", {}, "corpSetup"),
				data: null,
				value: "Inactive"
			}
		]);
	};

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [
						{
							id: "clinicId",
							displayValue$: this.translocoService.selectTranslate("Clinic ID", {}, "corpSetup"),
							value: "Clinic ID"
						},
						{
							id: "clinicName",
							displayValue$: this.translocoService.selectTranslate("Clinic Name", {}, "corpSetup"),
							value: "Clinic Name"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT1,
				type: "autocomplete",
				config: {
					type: MasterDataEnum.CLINIC_CATEGORIES,
					placeholder$: this.translocoService.selectTranslate("Clinic Type", {}, "corpSetup"),
					multiple: true,
					searchable: false,
					isPaginatedData: false
				} as IFilterAutoCompleteConfig
			},
      {
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.getStatusType.bind(this),
					placeholder$: this.translocoService.selectTranslate("Status", {}, "corpSetup"),
					isPaginatedData: true,
					defaultValue: true
				} as IFilterAutoCompleteConfig
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORP_SETUP_CLINIC);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadClinicList();
		}
	}

	onAddNewClinicClick() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, { relativeTo: this.route });
	}

	onViewClinicClick(row: ClinicViewModel) {
		this.hospitalClinicStateService.setClinic(row);
		this.router.navigate([row.idUlid, "info"], { relativeTo: this.route });
	}

	handleFilters(filterData: IFilterData) {
		this.pageConfig.q.filters = {
			msoCategories: filterData.autocompleteMasterInput1 as number[],
      status: filterData.autocompleteInput1 as boolean
		};
		const searchText = filterData.groupSelectSearch1.searchText;
		const clinicSearchText = setNullIfEmpty(searchText as string);
		this.pageConfig.q.searches = {
			id: filterData.groupSelectSearch1.selectedItemId === "clinicId" ? clinicSearchText : null,
			title: filterData.groupSelectSearch1.selectedItemId === "clinicName" ? clinicSearchText : null
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadClinicList();
	}

	loadClinicList() {
		this.totalItems$ = this.clinicWrapperService
			.getClinicCount(this.pageConfig)
			.pipe(tap(count => (this.totalItems = count)));

		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.clinicWrapperService
			.getAllClinic(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.clinicData = response.items;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadClinicList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadClinicList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "index",
				width: "3%",
				type: "sequence"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Clinic ID", {}, "corpSetup"),
				valueFieldPath: ["clinicId"],
				fieldId: "id",
				width: "15%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Clinic Name", {}, "corpSetup"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Clinic Type", {}, "corpSetup"),
				valueFieldPath: ["clinicTypeValue"],
				fieldId: "msoCategory",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Clinic Registration #", {}, "corpSetup"),
				valueFieldPath: ["regNo"],
				fieldId: "registrationNum",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Phone Number", {}, "corpSetup"),
				valueFieldPath: ["phoneNumberWithCountryCode"],
				fieldId: "phoneNumber",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Location", {}, "corpSetup"),
				valueFieldPath: null,
				fieldId: "cityStateName",
				cellTemplate: this.stateCityTemplate,
				width: "20%"
			},
      {
				columnLabel: this.translocoService.selectTranslate("Status", {}, "corpSetup"),
				valueFieldPath: null,
				fieldId: "status",
				cellTemplate: this.statusTemplate,
				width: "50px",
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.clinicActionTemplate,
				pinned: "right"
			}
		];
	}
}
