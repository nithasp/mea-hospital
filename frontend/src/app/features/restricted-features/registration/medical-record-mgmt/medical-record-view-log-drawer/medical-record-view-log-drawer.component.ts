import { finalize, Observable, switchMap } from "rxjs";

import { Component, ElementRef, OnInit, ViewChild, ViewContainerRef } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { getLocalEndOfDay, getLocalStartOfDay, getUTCDateTime } from "@shared/functions/date.functions";
import { setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterInputConfig
} from "@shared/models/interfaces/computed/IFilter";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { DrawerComponent } from "@ui/drawer/drawer.component";

@Component({
	selector: "app-medical-record-view-log-drawer",
	templateUrl: "./medical-record-view-log-drawer.component.html",
	styleUrls: ["./medical-record-view-log-drawer.component.scss"]
})
export class MedicalRecordViewLogDrawerComponent extends BaseComponent implements OnInit {
	@ViewChild("logDrawer") logDrawerRef: DrawerComponent;
	@ViewChild("viewLogPrintContainer") viewLogPrintContainer: ElementRef;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	medicalRecordRequests: Array<MedicalRecordViewModel> = [];
	isLogsLoading: boolean = false;

	isExpandedAll: boolean = false;

	sessionFilterData: IFilterData;
	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;
	scrollEnum = ScrollTypeEnum;
	medicalLogsCount$: Observable<number>;
	medicalLogsCount: number = 0;
	isNextPageExist: boolean = false;

	isResetFilter: boolean = false;
	constructor(
		private medicalRecordMgmtWrapperService: MedicalRecordManagementWrapperService,
		private masterDataService: MasterDataService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private viewContainerRef: ViewContainerRef
	) {
		super();
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.TEXT_INPUT1,
				type: "search",
				config: {
					inputType: "text",
					changeType: "change",
					placeholder: this.translocoService.translate("Search", {}, "registration")
				} as IFilterInputConfig
			},
			{
				name: FilterEnum.GROUP_DATE1,
				type: "group_date",
				isGroupControl: true,
				config: {
					changeType: "submit",
					displayType: "radio",
					label$: this.translocoService.selectTranslate("Date Of Birth", {}, "registration"),
					items: [
						{
							id: "exactDate",
							displayValue$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
							data: {
								label$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("Select Date", {}, "registration")
							}
						},
						{
							id: "dateRange",
							displayValue$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
							data: {
								label$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
								type: "date-range",
								dateRangePlaceholder: {
									startDate$: this.translocoService.selectTranslate("Start Date", {}, "registration"),
									endDate$: this.translocoService.selectTranslate("End Date", {}, "registration")
								}
							}
						}
					]
				} as IFilterGroupDateConfig
			}
		];
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.textInput1;
		const modifiedSearchText = setNullIfEmpty(searchText as string);

		let fromDate: string | null = null;
		let endDate: string | null = null;
		if (filterData.groupDate1.selectedDateRange) {
			fromDate = getUTCDateTime(getLocalStartOfDay(filterData.groupDate1.selectedDateRange.begin as string));
			endDate = getUTCDateTime(getLocalEndOfDay(filterData.groupDate1.selectedDateRange.end as string));
		} else if (filterData.groupDate1.selectedDate) {
			const date = getUTCDateTime(getLocalStartOfDay(filterData.groupDate1.selectedDate));
			fromDate = date;
			endDate = date;
		}
		this.pageConfig.page = 1;

		this.pageConfig.q.searches = {
			patientId: modifiedSearchText || null,
			patientName: modifiedSearchText || null,
			borrowerName: modifiedSearchText || null,
			renterName: modifiedSearchText || null,
			note: modifiedSearchText || null
		};

		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			startDateTime: fromDate,
			endDateTime: endDate
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.getViewLogData();
	}

	logScrollToLoad() {
		this.scrollListener(this.scrollEnum.MEDICAL_RECORD_MGMT_VIEW_LOG, this.medicalLogsCount, 15, () => {
			this.getViewLogData(true);
		});
	}

	getViewLogData(isScrolled: boolean = false) {
		if (isScrolled && !this.isNextPageExist) return;
		this.isLogsLoading = !isScrolled;
		if (this.isNextPageExist) (this.pageConfig.page as number) += 1;
		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			medicalRecordReqType: null
		};
		this.medicalRecordMgmtWrapperService
			.getMedicalRecordDocumentRequestCount(this.pageConfig)
			.pipe(
				switchMap(response => {
					this.medicalLogsCount = response;
					!isScrolled && this.logScrollToLoad();
					return this.medicalRecordMgmtWrapperService.getMedicalRecordDocumentRequests(this.pageConfig);
				})
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLogsLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.isNextPageExist = response.items.length >= (this.pageConfig?.q?.pageSize as number);
					this.medicalRecordRequests = isScrolled
						? this.medicalRecordRequests.concat(response.items)
						: [...response.items];
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onDrawerClose() {
		this.pageConfig.page = 1;
		this.isNextPageExist = false;
		this.resetFilter();
	}

	resetFilter() {
		this.isResetFilter = !this.isResetFilter;
	}

	onPrintViewLog() {
		const printContainer = document.getElementById("logHistory")?.outerHTML;
		// const templateView = this.viewContainerRef.createEmbeddedView(template).rootNodes[0] as HTMLElement;

		const newWin = window.open("");
		if (newWin) {
			newWin.document.write("<title>Document</title>");
			newWin.document.write(printContainer as string);
			setTimeout(function () {
				newWin.onafterprint = newWin.close;
				newWin.print();
			}, 500);
		}
	}
}
