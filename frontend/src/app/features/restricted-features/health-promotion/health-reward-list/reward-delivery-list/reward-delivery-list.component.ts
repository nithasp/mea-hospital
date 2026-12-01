import { Observable, tap } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { getDefaultErrorHandlerConfig, hasFilterDataInSessionStorage, setNullIfEmpty } from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IChipStatus } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { CustomBaseComponent } from "../../../setting/core/components/base/custom-base.component";
import { IHealthRewardDeliveryFilters } from "../../../setting/core/interfaces/base/IFilters";
import { IStatus } from "../../core/interfaces/http/IStatus";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { rewardDeliveryViewModel } from "../../core/views/rewardDeliveryList.view";

@Component({
	selector: "app-reward-delivery-list",
	templateUrl: "./reward-delivery-list.component.html",
	styleUrls: ["./reward-delivery-list.component.scss"]
})
export class RewardDeliveryListComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	dataList: rewardDeliveryViewModel[] = [];
	columns: ITableColumn<rewardDeliveryViewModel>[];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_CLINIC_LIST);

	statusEnum = StatusEnum;
	pageConfig: IHealthRewardDeliveryFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		search_word: "",
		search_in: ""
		// group_by_status: "2"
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

	statusOptions: AutoCompleteOption<IStatus>[] = [
		{ value: "รอจัดส่ง", data: { id: 1, status: "รอจัดส่ง" }, id: 1 }, // 1= รอจัดส่ง
		{ value: "จัดส่งแล้ว", data: { id: 2, status: "จัดส่งแล้ว" }, id: 2 }, // 2= จัดส่งแล้ว
		{ value: "รับรางวัลแล้ว", data: { id: 3, status: "รับรางวัลแล้ว" }, id: 3 }, // 3= รับรางวัลแล้ว
		{ value: "ยกเลิกการจัดส่ง", data: { id: 4, status: "ยกเลิกการจัดส่ง" }, id: 4 } // TODO: confirm if status cancel is 4
	];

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
							id: "employee_code",
							displayValue$: this.translocoService.selectTranslate("Employee Code", {}, "healthPromotion"),
							value: "employee_code"
						},
						{
							id: "name_th",
							displayValue$: this.translocoService.selectTranslate("Name", {}, "healthPromotion"),
							value: "name_th"
						},
						{
							id: "division_th",
							displayValue$: this.translocoService.selectTranslate("Division", {}, "healthPromotion"),
							value: "division_th"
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

	renderStatusName(status: number) {
		const findData = this.statusOptions.find(e => e.id === status);
		if (findData) {
			return findData.data.status as string;
		}
		return "";
	}

	handleClickViewDetail(row: rewardDeliveryViewModel) {
		this.router.navigate([`/health-promotion/health-reward/delivery-info/view/${row.id}`]);
	}

	openAddRewardDelivery() {
		this.router.navigate(["/health-promotion/health-reward/delivery-info/add"]);
	}

	openConfirmCancelDialog(row: rewardDeliveryViewModel) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate(
						"Confirm Cancel Of Delivery Description",
						{},
						"healthPromotion"
					),
					title: this.translocoService.selectTranslate("Confirm Cancel Of Delivery", {}, "healthPromotion"),
					confirmText: "Confirm",
					deleteActionCallback: () => this.cancelDeliveryById(row.id),
					successMsg: this.translocoService.translate("Delivery Canceled successfully", {}, "healthPromotion")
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

	cancelDeliveryById = (deliveryId: number) => {
		return this.healthCareWrapperService.cancelDelivery(`${deliveryId}`);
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
			.getRewardList(this.pageConfig)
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
				columnLabel: this.translocoService.selectTranslate("Delivery Number", {}, "healthPromotion"),
				valueFieldPath: ["delivery_number"],
				fieldId: "delivery_number"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Delivery Status", {}, "healthPromotion"),
				valueFieldPath: ["status"],
				fieldId: "status",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Reward Received Date", {}, "healthPromotion"),
				valueFieldPath: ["receive_date"],
				fieldId: "receive_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Employee Code", {}, "healthPromotion"),
				valueFieldPath: ["employee_code"],
				fieldId: "employee_code"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Fullname", {}, "healthPromotion"),
				valueFieldPath: ["employee_name"],
				fieldId: "employee_name",
				width: "180px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Departments", {}, "healthPromotion"),
				valueFieldPath: ["employee_division"],
				fieldId: "employee_division"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Reward Name", {}, "healthPromotion"),
				valueFieldPath: ["rewardsName"],
				fieldId: "rewardsName"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Value", {}, "healthPromotion"),
				valueFieldPath: ["rewardsAmount"],
				fieldId: "rewardsAmount"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Rewards Type", {}, "healthPromotion"),
				valueFieldPath: ["rewardsTypeName"],
				fieldId: "rewardsTypeName"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Deliver To", {}, "healthPromotion"),
				valueFieldPath: ["send_to"],
				fieldId: "send_to"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Deliver Date", {}, "healthPromotion"),
				valueFieldPath: ["send_date"],
				fieldId: "send_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Sender", {}, "healthPromotion"),
				valueFieldPath: ["sender"],
				fieldId: "sender"
			}
		];
	}
}
