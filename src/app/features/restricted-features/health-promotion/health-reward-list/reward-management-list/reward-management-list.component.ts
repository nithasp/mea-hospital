import { Observable, of, tap } from "rxjs";

import { HttpClient } from "@angular/common/http";
import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { SafeResourceUrl } from "@angular/platform-browser";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { SeasonTypeEnum } from "@shared/enums/season-type.enum";
import { getDefaultErrorHandlerConfig, hasFilterDataInSessionStorage, setNullIfEmpty } from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IChipStatus } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { CustomBaseComponent } from "../../../setting/core/components/base/custom-base.component";
import { IHealthComunityFilters } from "../../../setting/core/interfaces/base/IFilters";
import { EditHealthRewardPayload } from "../../core/models/payloads/reward.payload";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { HealthRewardListViewModel } from "../../core/views/healthRewardList.view";

@Component({
	selector: "app-reward-management-list",
	templateUrl: "./reward-management-list.component.html",
	styleUrls: ["./reward-management-list.component.scss"]
})
export class RewardManagementListComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("forwardingPersonTemplate") forwardingPersonTemplate!: TemplateRef<any>;

	dataList: HealthRewardListViewModel[] = [];
	columns: ITableColumn<HealthRewardListViewModel>[] = [];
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
			value: "เปิดใช้งาน",
			status: "active"
		},
		{
			id: 2,
			value: "ปิดใช้งาน",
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
	statusOptions: any[] = [
		{
			id: 1,
			value: "เปิดใช้งาน",
			status: "active"
		},
		{
			id: 2,
			value: "ปิดใช้งาน",
			status: "inactive"
		}
	];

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
			// this.getStatusList();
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

	openAddReward() {
		this.router.navigate(["/health-promotion/health-reward/management-info/add"]);
	}

	handleClickViewRewardDetail(row: HealthRewardListViewModel) {
		this.router.navigate([`/health-promotion/health-reward/management-info/view/${row.id}`]);
	}

	handleClickEditRewardDetail(row: HealthRewardListViewModel) {
		this.router.navigate([`/health-promotion/health-reward/management-info/edit/${row.id}`]);
	}

	openConfirmDeleteDialog(row: HealthRewardListViewModel) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("Comfirm Deletion Of Reward", {}, "healthPromotion"),
					title: this.translocoService.selectTranslate("Confirm Deletion of Reward Data", {}, "healthPromotion"),
					deleteActionCallback: () => this.deleteRewardDetail(row.id),
					successMsg: this.translocoService.translate("Reward deleted successfully", {}, "healthPromotion")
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

	deleteRewardDetail = (rewardId: number) => {
		return this.healthCareWrapperService.deleteHealthReward(`${rewardId}`);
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
			.getHealthRewardList(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					console.log("response.items=>", response.items);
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
				type: "sequence"
				// width: "50px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Stock Status", {}, "healthPromotion"),
				valueFieldPath: null,
				// valueFieldPath: ["_____"], // TODO: ask BE what key use in this field
				fieldId: "stock_status"
				// width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Create Date", {}, "healthPromotion"),
				valueFieldPath: ["create_at"],
				fieldId: "create_at"
				// width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Product Code", {}, "healthPromotion"),
				valueFieldPath: ["product_code"],
				fieldId: "product_code"
				// width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Product Name", {}, "healthPromotion"),
				valueFieldPath: ["product_name"],
				fieldId: "product_name"
				// width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Value", {}, "healthPromotion"),
				valueFieldPath: ["amount"],
				fieldId: "amount"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Amount", {}, "healthPromotion"),
				valueFieldPath: ["total_product"],
				fieldId: "total_product"
				// width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status Reward", {}, "healthPromotion"),
				valueFieldPath: ["status"],
				fieldId: "status"
				// width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Reward Exchange", {}, "healthPromotion"),
				valueFieldPath: ["reward_exchange_name"],
				fieldId: "reward_exchange_name"
				// width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Last Modified Date", {}, "healthPromotion"),
				valueFieldPath: ["update_at"],
				fieldId: "update_at"
				// width: "100px"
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
				pinned: "right"
				// width: "50px"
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

	// getStatusList() {
	// 	this.healthCareWrapperService.getStatusList().subscribe({
	// 		next: response => {
	// 			this.statusOptions = response;
	// 			this.chipStatus = response;
	// 		}
	// 	});
	// }

	handleSelectStatusChange(rewardId: any, status: string | number | boolean) {
		this.isLoading = true;
		this.healthCareWrapperService
			.getHealthRewardDetail(rewardId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const payload = EditHealthRewardPayload.mapFromViewModel(response);
					payload.status = Number(status);

					this.healthCareWrapperService
						.updateHealthReward(payload)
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
