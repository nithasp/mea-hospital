import { Observable, of, tap } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { SafeResourceUrl } from "@angular/platform-browser";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IChipStatus } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { CustomBaseComponent } from "../../../setting/core/components/base/custom-base.component";
import { IHealthComunityFilters } from "../../../setting/core/interfaces/base/IFilters";

import { FormBuilder, FormGroup } from "@angular/forms";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { HealthSeasonListViewModel } from "../../core/views/healthSeasonList.view";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { IStatus } from "../../core/interfaces/http/IStatus";
import { SeasonTypeEnum } from "@shared/enums/season-type.enum";

import { AddHealthSeasonPayload } from "../../core/models/payloads/add-health-season.payload";
import {
	AddHealthSeasonTabForm,
	AddHealthSeasonTabFormModel
} from "../../core/models/forms/add-health-season-tab.form";

@Component({
	selector: "app-health-season-list",
	templateUrl: "./health-season-list.component.html",
	styleUrls: ["./health-season-list.component.scss", "../competitions-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthSeasonListComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("forwardingPersonTemplate") forwardingPersonTemplate!: TemplateRef<any>;

	dataList: HealthSeasonListViewModel[] = [];
	columns: ITableColumn<HealthSeasonListViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = false;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_CLINIC_LIST);

	statusEnum = StatusEnum;
	pageConfig: IHealthComunityFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		search_word: "",
		search_in: "",
		group_by_status: "1,2,3"
		// filters: {}
	};

	currentPDFUrl: SafeResourceUrl | null; // NOTE: for print PDF case 3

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

	// Filter
	selectedCategory: string[] = [];
	paramFilterStatus: string = "";
	selectedStatus: number[] = [];
	selectedStatusLabels: string[] = [];
	filterCount: number = 0;
	isFilterOpen: boolean = false;
	statusOptions: any[] = [];

	// form control
	formGroupHealthDetail: FormGroup<AddHealthSeasonTabForm>;
	seasonTypeValue = SeasonTypeEnum.Team;
	missionList: any = [];
	rewardList: any = [];

	constructor(
		private router: Router,
		private authenticationService: AuthenticationService,
		private translocoService: TranslocoService,
		private healthCareWrapperService: HealthCareWrapperService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private http: HttpClient,
		private fb: FormBuilder
	) {
		super();
	}

	ngOnInit() {
		this.formGroupHealthDetail = this.fb.group<AddHealthSeasonTabForm>(new AddHealthSeasonTabForm());
		this.setDefaultPage(this.pageConfig);
		// this.fetchDataList();
		this.checkPermissions();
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

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC!);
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

	openAddHealthSeason() {
		this.router.navigate(["/health-promotion/competitions/health-season-info/add"]);
	}

	handleClickViewSeasonDetail(row: HealthSeasonListViewModel) {
		this.router.navigate([`/health-promotion/competitions/health-season-info/view/${row.id}`]);
	}

	handleClickEditSeasonDetail(row: HealthSeasonListViewModel) {
		this.router.navigate([`/health-promotion/competitions/health-season-info/edit/${row.id}`]);
	}

	openConfirmDeleteDialog(row: HealthSeasonListViewModel) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("Comfirm Deletion Of Season Msg", {}, "healthPromotion"),
					title: this.translocoService.selectTranslate("Confirm Deletion of Season Data", {}, "healthPromotion"),
					deleteActionCallback: () => this.deleteSeasonDetail(row.id),
					successMsg: this.translocoService.translate("Season deleted successfully", {}, "healthPromotion")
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

	deleteSeasonDetail = (seasonId: number) => {
		return this.healthCareWrapperService.deleteSeason(`${seasonId}`);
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
			.getAllSeasonList(this.pageConfig)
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
				columnLabel: this.translocoService.selectTranslate("Season Type", {}, "healthPromotion"),
				valueFieldPath: ["season_type_th"],
				fieldId: "season_type_th",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Season Name", {}, "healthPromotion"),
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
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Number of Participants", {}, "healthPromotion"),
				valueFieldPath: ["total_person_team"],
				fieldId: "total_person_team",
				width: "110px",
				class: "align-center"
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

	getStatusList() {
		this.healthCareWrapperService
			.getStatusList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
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

	handleSelectStatusChange(seasonId: any, status: string | number | boolean) {
		this.isLoading = true;
		this.healthCareWrapperService
			.getSeasonDetail(seasonId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const { season, join_season, join_reward } = response;

					this.formGroupHealthDetail.patchValue(AddHealthSeasonTabFormModel.mapFromViewModel(season as any));
					this.seasonTypeValue = season.season_type.id;
					this.missionList = join_season.map((e, index) => ({
						...e,
						...e.mission,
						mission_id: e.mission.id,
						id: e.id,
						index: index + 1,
						member_level: e.member_level.map(data => data.id),
						member_level_name: e.member_level.map(data => data.level),
						special_officer: e.special_officer.map(data => data.id)
					}));
					this.rewardList = join_reward.map((e, index) => ({
						...e,
						...e.reward,
						index: index + 1,
						reward_condition_id: e.reward_condition.id,
						reward_id: e.reward.id,
						id: e.id,
						reward_status: e.reward.status
					}));

					const payload = AddHealthSeasonPayload.buildPayload();

					payload.mapSeasonDataStatusChange({ ...this.formGroupHealthDetail.getRawValue(), status });
					payload.mapHealthMissionData(this.missionList);
					payload.mapHealthRewardData(this.rewardList);
					payload.isChangePicture();

					this.healthCareWrapperService
						.updateSeason(payload, seasonId)
						.pipe(this.pickFirstOrUntil())
						.subscribe({
							next: () => {
								this.utilityService.showSnackBarCloseLabel("Updated Data Successfully");
								this.fetchDataList();
							},
							error: err => {
								this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
							}
						});
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}
}
