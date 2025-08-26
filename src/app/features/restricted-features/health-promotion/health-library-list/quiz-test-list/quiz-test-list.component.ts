import { Observable, of, tap } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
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
import { classRoomViewModel } from "../../core/views/classRoom.view";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";
import { convertStringDateTimeFormat } from "@shared/functions";
import { IClassRoom } from "../../core/interfaces/http/IClassRoom";

@Component({
	selector: "app-quiz-test-list",
	templateUrl: "./quiz-test-list.component.html",
	styleUrls: ["./quiz-test-list.component.scss", "../health-library-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class QuizTestListComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	dataList: classRoomViewModel[] = [];
	columns: ITableColumn<classRoomViewModel>[];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_CLINIC_LIST);

	statusEnum = StatusEnum;
	pageConfig: IHealthComunityFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		search_word: "",
		search_in: "",
		group_by_article_type: "3"
		// filters: {}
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

	// Filter
	selectedCategory: string[] = [];
	paramFilterStatus: string = "";
	selectedStatus: number[] = [];
	selectedStatusLabels: string[] = [];
	filterCount: number = 0;
	isFilterOpen: boolean = false;

	constructor(
		private router: Router,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private healthCareWrapperService: HealthCareWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
		this.getFilterConfig();
		this.checkForPreviousFilters();
		this.getStatusList();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();

			this.fetchDataList();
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
						{
							id: "title", // รหัสพนักงาน
							displayValue$: this.translocoService.selectTranslate("Title", {}, "healthPromotion"),
							value: "title"
						},

						{
							id: "createBy", // ชื่อ/นามสกุล
							displayValue$: this.translocoService.selectTranslate("Create By", {}, "healthPromotion"),
							value: "createBy"
						}
					]
				} as IFilterGroupSelectSearchConfig
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORP_SETUP_CLINIC);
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

	openAddQuizTest() {
		this.router.navigate(["/health-promotion/health-library/quiz-test-info/add"]);
	}

	handleClickViewDetail(row: classRoomViewModel) {
		this.router.navigate([`/health-promotion/health-library/quiz-test-info/view/${row.id}`]);
	}

	handleClickEditDetail(row: classRoomViewModel) {
		this.router.navigate([`/health-promotion/health-library/quiz-test-info/edit/${row.id}`]);
	}

	openConfirmDeleteDialog(row: classRoomViewModel) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate(
						"Comfirm Deletion Of Quiz Test Msg",
						{},
						"healthPromotion"
					),
					title: this.translocoService.selectTranslate("Confirm Deletion of Quiz Test Data", {}, "healthPromotion"),
					deleteActionCallback: () => this.deleteClassRoomDetail(row.id),
					successMsg: this.translocoService.translate("Quiz Test deleted successfully", {}, "healthPromotion")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.fetchDataList();
					}
				}
			});
	}

	deleteClassRoomDetail = (classroomId: number) => {
		return this.healthCareWrapperService.deleteClassroom(`${classroomId}`);
	};

	handleFilters(filterData: IFilterData) {
		let keyword = filterData.groupSelectSearch1.searchText;
		let selectedItemId = filterData.groupSelectSearch1.selectedItemId;
		keyword = setNullIfEmpty(keyword as string);
		selectedItemId = setNullIfEmpty(selectedItemId as string);

		this.pageConfig = {
			...this.pageConfig,
			search_word: keyword ?? "",
			search_in: selectedItemId ?? ""
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	fetchDataList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.healthCareWrapperService
			.getAllClassroomList(this.pageConfig)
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
			group_by_status: this.paramFilterStatus
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	clearFilters() {
		this.selectedCategory = [];
		this.selectedStatus = [];
		this.selectedStatusLabels = [];
		this.paramFilterStatus = "";
	}

	onStatusChange(status: any): void {
		const statusId = status.id;
		const index = this.selectedStatus.indexOf(statusId);
		if (index !== -1) {
			this.selectedStatus.splice(index, 1);
		} else {
			this.selectedStatus.push(statusId);
		}

		this.paramFilterStatus = this.selectedStatus.join(",");

		if (this.selectedStatus.length === 0) {
			this.paramFilterStatus = this.statusOptions.map((i: any) => i.id).join(",");
		}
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
				columnLabel: this.translocoService.selectTranslate("Status", {}, "healthPromotion"),
				valueFieldPath: ["status"],
				fieldId: "status",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Create Date", {}, "healthPromotion"),
				valueFieldPath: ["create_at_buddhist_format"],
				fieldId: "create_at_buddhist_format",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Title", {}, "healthPromotion"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "250px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Publication Start Date", {}, "healthPromotion"),
				valueFieldPath: ["start_date_buddhist_format"],
				fieldId: "start_date_buddhist_format",
				width: "180px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Publication End Date", {}, "healthPromotion"),
				valueFieldPath: ["end_date_buddhist_format"],
				fieldId: "end_date_buddhist_format",
				width: "180px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Last Modified Date", {}, "healthPromotion"),
				valueFieldPath: ["update_at_buddhist_format"],
				fieldId: "update_at_buddhist_format",
				width: "150px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("Number of Participants", {}, "healthPromotion"),
				valueFieldPath: ["views"],
				fieldId: "views"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Create By", {}, "healthPromotion"),
				valueFieldPath: ["create_by"],
				fieldId: "create_by"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				width: "50px"
			}
		];
	}

  handleSelectStatusChange(item: IClassRoom, status: string | number | boolean) {
		this.isLoading = true;

		let payload: any = {
			...item,
			status,
      start_date:
        !item.start_date || item.start_date === "01/01/0001"
          ? null
          : convertStringDateTimeFormat(item.start_date, DAYJS_DATE_FORMAT_SLASH, DATE_PAYLOAD_FORMAT),
      end_date:
        !item.end_date || item.end_date === "01/01/0001"
          ? null
          : convertStringDateTimeFormat(item.end_date, DAYJS_DATE_FORMAT_SLASH, DATE_PAYLOAD_FORMAT),
		};

		let {
			create_at_buddhist_format,
			update_at_buddhist_format,
			start_date_buddhist_format,
			end_date_buddhist_format,
			items,
      picture,
      detail,
      update_at,
      create_at,
      create_by,
      link_video,
      views
      : _,
			...selectedPayload
		} = payload;

		this.healthCareWrapperService
			.updateClassroom(selectedPayload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.utilityService.showSnackBarCloseLabel("Quiz Test status updated successfully");
					this.fetchDataList();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}
}
