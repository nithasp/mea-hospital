import { finalize, Observable, of, tap } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AnnouncementPopupDialogComponent } from "@shared/components/feature/announcement-block/announcement-pop-up-dialog/announcement-pop-up-dialog.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_LG, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { getLocalEndOfDay, getLocalStartOfDay, getUTCDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterDateTabConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { AnnouncementViewModel } from "@shared/models/view/announcement.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { InputDateRangeFormModel } from "@ui/controls/input-date-range/input-date-range.form";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { AnnouncementDialogComponent } from "./announcement-dialog/announcement-dialog.component";

@Component({
	selector: "app-announcement",
	templateUrl: "./announcement.component.html",
	// styleUrls: ["./announcement.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class AnnouncementComponent extends BaseComponent implements OnInit, AfterViewInit {
	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;

	filterConfig: Array<IFilterConfig> = [];
	columns: ITableColumn<AnnouncementViewModel>[] = [];

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	announcementViewData: AnnouncementViewModel[];

	totalItems$: Observable<number>;
	totalItems: number;
	hasWriteAccess: boolean;

	organizationId: string;
	isFetchingData = false;
	isDeleting = false;

	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.GENERAL_ADMIN_ANNOUNCEMENT);

	recordedBy: IRecordedBy;
	recordedAt: string;

	institution = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	constructor(
		private generalAdminWrapperService: GeneralAdminWrapperService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		private translocoService: TranslocoService,
		private hospitalWrapperService: HospitalWrapperService,
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.getCompanyDetails();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: company => {
					if (!company.idUlid) {
						return;
					}
					this.organizationId = company.idUlid;
					this.initComponent();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	initComponent() {
		this.setDefaultPage(this.pageConfig);
		// this.checkPermissions();
		this.setFilterConfig();

		this.checkForPreviousFilters();
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const modifiedSearchText = setNullIfEmpty(searchText as string);
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds || [];

		this.pageConfig.q.orSearches = {
			title: selectedItems.includes("title") ? modifiedSearchText : null,
			description: selectedItems.includes("desc") ? modifiedSearchText : null,
			recordedBy: selectedItems.includes("recordedBy") ? modifiedSearchText : null
		};

		let requestStartDate: string | null = null;
		let requestEndDate: string | null = null;

		const dateTabInput = filterData.dateTabInput1 as InputDateRangeFormModel;
		if (dateTabInput && dateTabInput?.begin && dateTabInput?.end) {
			requestStartDate = getUTCDateTime(
				getLocalStartOfDay((filterData.dateTabInput1 as InputDateRangeFormModel).begin as string)
			);
			requestEndDate = getUTCDateTime(
				getLocalEndOfDay((filterData.dateTabInput1 as InputDateRangeFormModel).end as string)
			);
		}

		this.pageConfig.q.filters = {
			startDate: requestStartDate as string,
			endDate: requestEndDate as string,
			institutionIds: (filterData.autocompleteInput1 as string[]) || []
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.getAnnouncementListData();
	}

	getAnnouncementListData() {
		this.isFetchingData = true;
		this.unsubscribeSubscriptionList();

		this.totalItems$ = this.generalAdminWrapperService
			.getAnnouncementCount(this.pageConfig)
			.pipe(tap(response => (this.totalItems = response)));

		this.subscriptionList = this.generalAdminWrapperService
			.getAnnouncementList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isFetchingData = false))
			)
			.subscribe({
				next: response => {
					this.announcementViewData = response.items;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.getAnnouncementListData();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getAnnouncementListData();
	}

	// private checkPermissions() {
	// 	this.hasWriteAccess = this.authenticationService.hasWriteAccess(
	// 		SUB_MENU_KEYS[MAIN_MENUS_KEYS.generalAdmin].ANNOUNCEMENT as string
	// 	);
	// }

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	private setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "title",
							displayValue$: this.translocoService.selectTranslate("Title", {}, "registration"),
							value: "Title"
						},
						{
							id: "desc",
							displayValue$: this.translocoService.selectTranslate("Description", {}, "registration"),
							value: "Description"
						},
						{
							id: "recordedBy",
							displayValue$: this.translocoService.selectTranslate("Announced By", {}, "registration"),
							value: "Announced By"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.DATE_TAB_INPUT1,
				type: "date-tab",
				config: {
					changeType: "submit",
					displayType: "date-range",
					dateRangeSeparator: "to",
					label: this.translocoService.selectTranslate("Date Range", {}, "registration"),
					dateRangePlaceholder: {
						startDate$: this.translocoService.selectTranslate("Start Date", {}, "registration"),
						endDate$: this.translocoService.selectTranslate("End Date", {}, "registration")
					},
					headerText$: this.translocoService.selectTranslate("Date Range :", {}, "registration")
				} as IFilterDateTabConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.institution.bind(this),
					placeholder$: this.translocoService.selectTranslate("Institution", {}, "registration"),
					headerText$: this.translocoService.selectTranslate("Institution :", {}, "registration"),
					isPaginatedData: false,
					isAsyncData: true,
					searchable: true,
					showCheckbox: true,
					multiple: true,
					isHeaderChip: true,
					showFooterTemplate: false,
					showHeaderTemplate: true,
					pageSize: -1,
					changeType: "submit"
				} as unknown as IFilterAutoCompleteConfig
			}
		];
	}

	private checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.GENERAL_ADMIN_ANNOUNCEMENT);
		if (filterData && filterData.data && !filterData.isFilterEmpty) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
		this.getAnnouncementListData();
	}

	openAddAnnouncementDialog(announcementData?: AnnouncementViewModel, index?: number) {
		const dialogRef = this.matDialog.open(AnnouncementDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG,
			data: {
				data: announcementData,
				organizationID: this.organizationId
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.updateAnnouncementData(response, !!announcementData, index);
					}
				}
			});
	}

	updateAnnouncementData(updatedData: AnnouncementViewModel, isUpdating: boolean, index?: number) {
		const data = [...this.announcementViewData];
		if (!isUpdating) {
			data.push(updatedData);
		} else {
			data.splice(index as number, 1, updatedData);
		}
		this.announcementViewData = [...data];
	}

	onDeleteAnnouncement(announcementIdUlid: string, index: number) {
		this.isDeleting = true;
		this.generalAdminWrapperService
			.deleteAnnouncement(announcementIdUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDeleting = false))
			)
			.subscribe({
				next: response => {
					if (response.status) {
						const data = [...this.announcementViewData];
						data.splice(index, 1);
						this.announcementViewData = [...data];
						const message = this.translocoService.translate(
							"Announcement have been deleted successfully",
							{},
							"registration"
						);
						this.utilityService.displayErrorSnackbarWithMessage(message);
					}
				}
			});
	}

	openAnnouncementDialog() {
		const dialogRef = this.matDialog.open(AnnouncementPopupDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG
		});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Announcement Title", {}, "registration"),
				valueFieldPath: ["announcementTitle"],
				fieldId: "announcementTitle",
				width: "20%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Announcement Description", {}, "registration"),
				valueFieldPath: ["announcementDesc"],
				fieldId: "announcementDesc",
				width: "15%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Institution", {}, "registration"),
				valueFieldPath: null,
				fieldId: "institutions",
				width: "20%",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Department", {}, "registration"),
				valueFieldPath: null,
				fieldId: "departments",
				width: "50px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Role", {}, "registration"),
				valueFieldPath: null,
				fieldId: "roles",
				width: "50px",
				class: "align-center",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Start Date", {}, "registration"),
				valueFieldPath: ["announcementStartDate"],
				fieldId: "announcementStartDate",
				width: "50px",
				class: "align-center",
				show: true,
				type: "date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("End Date", {}, "registration"),
				valueFieldPath: ["announcementEndDate"],
				fieldId: "announcementEndDate",
				width: "50px",
				class: "align-center",
				show: true,
				type: "date"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				pinned: "right",
				show: true
			}
		];
	}
}
