import { finalize, forkJoin, Observable, tap } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { getLocalEndOfDay, getLocalStartOfDay, getUTCDateTime } from "@shared/functions/date.functions";
import { setNullIfEmpty } from "@shared/functions/utility.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterInputConfig
} from "@shared/models/interfaces/computed/IFilter";
import { AnnouncementUserViewModel, AnnouncementViewModel } from "@shared/models/view/announcement.view";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { GeneralAdminHttpService } from "@shared/services/local-services/http/general-admin-http.service";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";

import { LoaderContentComponent } from "../../../../../ui/loaders/loader-content/loader-content.component";
import { AnnouncementListComponent } from "../announcement-list/announcement-list.component";
import { InputDateRangeFormModel } from "@ui/controls/input-date-range/input-date-range.form";

@Component({
	selector: "app-announcement-view",
	standalone: true,
	templateUrl: "./announcement-view.component.html",
	// styleUrls: ["./announcement-view.component.scss"],
	providers: [GeneralAdminWrapperService, GeneralAdminHttpService],
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		InputTextComponent,
		InputDateComponent,
		CardComponent,
		AnnouncementListComponent,
		PageFiltersCompactComponent,
		ScrollDirective,
		BlockEmptyComponent,
		LoaderContentComponent
	]
})
export class AnnouncementViewComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() isReset: boolean;
	@Input() isDialogView: boolean = false;
	@Input() showUnacknowledgeOnly: boolean = false;

	@Output() closed = new EventEmitter<boolean>();

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;

	filterConfig: Array<IFilterConfig> = [];
	isDisabled: boolean = true;
	userAnnouncementsData: AnnouncementViewModel[] = [];
	isLoading = false;
	isManagingUserAnnouncemnet = false;
	currentUser: AppUserViewModel = {} as AppUserViewModel;
	userId: string;
	scrollEnum = ScrollTypeEnum;

	isNextPageExist: boolean = false;
	announcmentCount: number;

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	isManageAnnouncement: boolean = false;

	selectedAnnouncementIds: string[] = [];
	constructor(
		private generalAdminWrapperService: GeneralAdminWrapperService,
		private authService: AuthenticationService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.getCurrentUser();
		this.setFilterConfig();
		this.updateUserAnnouncementList();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.getUserAnnouncementList();
		}
	}

	get isActionButtonDisabled() {
		return !this.selectedAnnouncementIds.length;
	}

	get isEmptyAnnouncement() {
		return !!this.userAnnouncementsData.length;
	}

	getCurrentUser() {
		this.authService.currentUser$.pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.currentUser = response;
				this.getUserAnnouncementList();
			}
		});
	}

	updateUserAnnouncementList() {
		this.generalAdminWrapperService.userAnnouncementData$.pipe(this.pickUntil()).subscribe(() => {
			this.getUserAnnouncementList();
		});
	}

	annoucmentScrollToLoad() {
		this.scrollListener(this.scrollEnum.USER_ANNOUNCEMENT, this.announcmentCount, 15, () => {
			this.getUserAnnouncementList(true);
		});
	}

	getUserAnnouncementList(isScrolled: boolean = false) {
		if (isScrolled && !this.isNextPageExist) return;
		this.isLoading = !isScrolled;
		if (this.isNextPageExist) (this.pageConfig.page as number) += 1;
		if (this.isDialogView) {
			this.pageConfig.q.filters = {
				...this.pageConfig.q.filters,
				isPopUpAnnouncement: true,
				isAcknowledge: false
			};
		}
		const obs$ = [
			this.generalAdminWrapperService.getUserAnnouncementCount(this.currentUser.idUlid, this.pageConfig).pipe(
				tap(response => {
					this.announcmentCount = response;
					!isScrolled && this.annoucmentScrollToLoad();
				})
			),
			this.generalAdminWrapperService.getUserAnnouncementList(this.currentUser.idUlid, this.pageConfig)
		];

		forkJoin(obs$)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const announcementData = (response[1] as IPageableData<AnnouncementViewModel>).items;
					this.isNextPageExist = announcementData.length >= (this.pageConfig?.q?.pageSize as number);

					this.userAnnouncementsData = isScrolled
						? this.userAnnouncementsData.concat(announcementData)
						: [...announcementData];
					// this.userAnnouncementsData = !this.showUnacknowledgeOnly
					// 	? announcementData
					// 	: announcementData.filter(item => !item.isAcknowledge);
				}
			});
	}

	private handleActionAndSubscribe(
		actionObservable: Observable<any>,
		successMessageKey: string,
		successCallback: Function,
		isAcknowledge: boolean = true
	): void {
		this.isManagingUserAnnouncemnet = true;

		forkJoin(
			this.isDialogView
				? [this.generalAdminWrapperService.updateShowAnnouncmentStatus(this.currentUser.idUlid), actionObservable]
				: [actionObservable]
		)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isManagingUserAnnouncemnet = false))
			)
			.subscribe({
				next: () => {
					const message = this.translocoService.translate(successMessageKey, {}, "shared");
					isAcknowledge
						? this.utilityService.showSnackBarCloseLabel(message)
						: this.utilityService.displayErrorSnackbarWithMessage(message);
					successCallback();
				}
			});
	}

	onDeleteUserAnnouncement() {
		const deleteUserAnnouncementAction = this.generalAdminWrapperService.deleteUserAnnouncement(
			this.currentUser.idUlid,
			{ announcementIds: this.selectedAnnouncementIds }
		);

		this.handleActionAndSubscribe(
			deleteUserAnnouncementAction,
			"Announcement(s) have been deleted successfully",
			() => {
				this.updateAnnouncements();
				this.generalAdminWrapperService.updateUserAnnouncementCount();
				// this.generalAdminWrapperService.updateUserAnnouncementData();

				this.selectedAnnouncementIds = [];
				this.isManageAnnouncement = false;
			},
			false
		);
	}

	onAcknowledgedUserAnnouncement(isSingle = false, announcementIdUlid?: string) {
		const payload = {
			announcementIds: isSingle && announcementIdUlid ? [announcementIdUlid as string] : this.selectedAnnouncementIds
		};

		const acknowledgeUserAnnouncementAction = this.generalAdminWrapperService.acknowledgeUserAnnouncement(
			this.currentUser.idUlid,
			payload
		);

		this.handleActionAndSubscribe(
			acknowledgeUserAnnouncementAction,
			"Announcement(s) have been marked as acknowledged successfully",
			() => {
				this.updateAcknowledgeAnnouncement(payload.announcementIds);
				this.generalAdminWrapperService.updateUserAnnouncementCount();
				// this.generalAdminWrapperService.updateUserAnnouncementData();
				this.selectedAnnouncementIds = [];
				this.isManageAnnouncement = false;
			}
		);
	}

	updateAcknowledgeAnnouncement(selectedIds: string[]) {
		// this.userAnnouncementsData = [...this.userAnnouncementsData].map(item => {
		// 	if (selectedIds.includes(item.announcementIdUlid)) {
		// 		return { ...item, isAcknowledge: true };
		// 	}
		// 	return item;
		// });
	}

	updateAnnouncements() {
		// this.userAnnouncementsData = [...this.userAnnouncementsData].filter(
		// 	item => !this.selectedAnnouncementIds.includes(item.announcementIdUlid)
		// );
	}

	onManageAnnouncement() {
		this.isManageAnnouncement = !this.isManageAnnouncement;
		this.selectedAnnouncementIds = [];
	}

	onAnnouncementSelection(data: { announcmentId: string; isSelected: boolean }) {
		if (data && data.isSelected) {
			this.selectedAnnouncementIds.push(data.announcmentId);
		} else if (data && !data.isSelected) {
			this.selectedAnnouncementIds = this.selectedAnnouncementIds.filter(item => item !== data.announcmentId);
		}
	}

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.textInput1;
		const modifiedSearchText = setNullIfEmpty(searchText as string);

		this.pageConfig.q.orSearches = {
			title: modifiedSearchText || null,
			description: modifiedSearchText || null,
			recordedBy: modifiedSearchText || null
		};

		let requestStartDate: string | null = null;
		let requestEndDate: string | null = null;

		if (filterData.groupDate1) {
			if (filterData.groupDate1?.selectedDate) {
				requestStartDate = getUTCDateTime(getLocalStartOfDay(filterData.groupDate1.selectedDate as string));
				requestEndDate = getUTCDateTime(getLocalEndOfDay(filterData.groupDate1.selectedDate as string));
			}
			const selectedDateTabRange = filterData.groupDate1?.selectedDateRange as InputDateRangeFormModel;
			if (selectedDateTabRange && selectedDateTabRange?.begin && selectedDateTabRange?.end) {
				requestStartDate = getUTCDateTime(getLocalStartOfDay(selectedDateTabRange?.begin as string));
				requestEndDate = getUTCDateTime(getLocalEndOfDay(selectedDateTabRange?.end as string));
			}
		}

		this.pageConfig.q.filters = {
			startDate: requestStartDate as string,
			endDate: requestEndDate as string
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.getUserAnnouncementList();
	}

	private setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.TEXT_INPUT1,
				type: "search",
				config: {
					inputType: "text",
					placeholder: this.translocoService.translate("Search here", {}, "shared"),
					label: this.translocoService.translate("Search here", {}, "shared")
				} as IFilterInputConfig
			},
			{
				name: FilterEnum.GROUP_DATE1,
				type: "group_date",
				isGroupControl: true,
				config: {
					changeType: "submit",
					displayType: "radio",
					showSelectionCount: false,
					label$: this.translocoService.selectTranslate("Filter Date:", {}, "registration"),
					showDateTab: true,
					dateTabConfig: {
						displayType: "date",
						defaultValue: getUTCDateTime()
					},
					items: [
						{
							id: "exactDate",
							value: "Exact Date",
							data: {
								label$: this.translocoService.selectTranslate("Select Date", {}, "registration"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("Exact Date"),
								isInline: true
							}
						},
						{
							id: "dateRange",
							value: "Date Range",
							data: {
								label$: this.translocoService.selectTranslate("Select Date Range", {}, "registration"),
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

	//is isDialogView true
	onDialogClose() {
		this.closed.emit(true);
	}
}
