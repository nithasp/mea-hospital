import { Observable, of, tap } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router, ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IChipStatus } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { CustomBaseComponent } from "../../../setting/core/components/base/custom-base.component";
import { IHealthComunityFilters } from "../../../setting/core/interfaces/base/IFilters";
import { IStatus } from "../../core/interfaces/http/IStatus";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { communityHealthViewModel } from "../../core/views/communityHealth.view";
import { employeeListLogsViewModel } from "../../core/views/employeeListLogs.view";

@Component({
  selector: 'app-community-health-access',
  templateUrl: './community-health-access.component.html',
  styleUrl: './community-health-access.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class CommunityHealthAccessComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	dataList: employeeListLogsViewModel[] = [];
	columns: ITableColumn<employeeListLogsViewModel>[];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.SOCIAL_WORK_COMMUNITY_REPORT_COMMUNITY_HEALTH);

	statusEnum = StatusEnum;
	pageConfig: any = {
    sort: "",
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		search_word: "",
		//search_in: "",
	};

	tabs: ITab[] = [];

	chipStatus: IChipStatus[] = [
		{
			id: 1,
			value: "Draft",
			status: "neutral"
		},
		{
			id: 2,
			value: "Active",
			status: "active"
		},
		{
			id: 3,
			value: "InActive",
			status: "inactive"
		}
	];

	statusOptions: AutoCompleteOption<IStatus>[] = [];
  filterRange: any = [
    {
			id: "asc",
			value: "มาก - น้อย",
		},
    {
			id: "desc",
			value: "น้อย - มาก",
		}
  ]

	// Filter
	selectedCategory: string[] = [];
	paramFilterStatus: string = "";
	selectedStatus: number[] = [];
  selectedStatusRadio: any = "";
	selectedStatusLabels: string[] = [];
	filterCount: number = 0;
	isFilterOpen: boolean = false;

	constructor(
		private router: Router,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private healthCareWrapperService: HealthCareWrapperService,
    private route: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
		this.getFilterConfig();
		this.checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.fetchDataList();
			this.getStatusList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	getFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				isGroupControl: true,
				config: {
					inputType: "text",
					items: [
						// TODO: update search filter to use new employee code to search
						// {
						// 	id: "employee_id", // รหัสพนักงาน
						// 	displayValue$: this.translocoService.selectTranslate("Employee Code", {}, "healthPromotion"),
						// 	value: "employee_id"
						// },

						{
							id: "name", // ชื่อ/นามสกุล
							displayValue$: this.translocoService.selectTranslate("Fullname", {}, "healthPromotion"),
							value: "name"
						}
					]
				} as IFilterGroupSelectSearchConfig
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.SOCIAL_WORK_COMMUNITY_REPORT_COMMUNITY_HEALTH);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.fetchDataList();
		}
	}

	getStatusList() {
		this.healthCareWrapperService.getStatusList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.statusOptions = response;
				this.chipStatus = response;
			}
		});
	}
	renderStatusName(status: number) {
		const findData = this.statusOptions.find(e => e.id === status);
		if (findData) {
			return findData.value as string;
		}
		return "";
	}

	handleClickViewDetail(row: communityHealthViewModel) {
    this.router.navigate([`view/${row.id}`], { relativeTo: this.route });
	}

	handleFilters(filterData: IFilterData) {
		let keyword = filterData.groupSelectSearch1.searchText;
		let selectedItemId = filterData.groupSelectSearch1.selectedItemId;
		keyword = setNullIfEmpty(keyword as string);
		selectedItemId = setNullIfEmpty(selectedItemId as string);

		this.pageConfig = {
			...this.pageConfig,
			search_word: keyword ?? "",
			//search_in: selectedItemId ?? ""
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	fetchDataList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.healthCareWrapperService
			.getEmployeeReportLogs(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.dataList = response.items;
					this.totalItems = response.total_record ?? 0;

          console.log(response)
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.fetchDataList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.fetchDataList();
	}

	// Customize filter
	toggleFilter() {
		this.isFilterOpen = !this.isFilterOpen;
	}

	ApplyFilter() {
		this.toggleFilter();

		this.pageConfig = {
			...this.pageConfig,
			//group_by_status: this.paramFilterStatus
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	clearFilters() {
    this.pageConfig.sort = "";
		this.selectedCategory = [];
		this.selectedStatus = [];
    this.selectedStatusRadio = "";
		this.selectedStatusLabels = [];
		this.paramFilterStatus = "";
	}

	// onStatusChange(status: any): void {
	// 	const statusId = status.id;
	// 	const index = this.selectedStatus.indexOf(statusId);
	// 	if (index !== -1) {
	// 		this.selectedStatus.splice(index, 1);
	// 	} else {
	// 		this.selectedStatus.push(statusId);
	// 	}

	// 	this.paramFilterStatus = this.selectedStatus.join(",");

	// 	if (this.selectedStatus.length === 0) {
	// 		this.paramFilterStatus = this.statusOptions.map((i: any) => i.id).join(",");
	// 	}
	// }

  onStatusChangeRadio(selectedId: any) {
    this.pageConfig.sort = selectedId;
  }

  pageFilterReset(e: any) {
    this.pageConfig.sort = "";
  }

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: null,
				fieldId: "index",
				type: "sequence",
				width: "50px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Fullname", {}, "healthPromotion"),
				valueFieldPath: ["name"],
				fieldId: "name",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("platform", {}, "healthPromotion"),
				valueFieldPath: ["format"],
				fieldId: "format",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("last_access_date", {}, "healthPromotion"),
				valueFieldPath: ["date"],
				fieldId: "date",
				width: "250px"
			},
		];
	}
}