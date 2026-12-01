import { Observable, finalize, of, tap } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_LG, MODAL_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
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
import { ManageUsersListModel } from "../../core/views/manageUsersList.view";
import { IExchangeManagement } from "../../core/interfaces/http/IExchangeManagement";
import { ExchangeManagementListModel } from "../../core/views/exchangeManagementview";
import { ExchangeManagementModalComponent } from "../../modals/exchange-management-modal/exchange-management-modal.component";

@Component({
	selector: "app-exchange-management",
	templateUrl: "./exchange-management.component.html",
	styleUrls: ["./exchange-management.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class ExchangeManagementComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	dataList: IExchangeManagement[] = [];
	columns: ITableColumn<ExchangeManagementListModel>[];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.SOCIAL_WORK_HEALTHCARE_CENTER_SETTING_EXCHANGE_MANAGEMENT
	);

	statusEnum = StatusEnum;
	pageConfig: IHealthComunityFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		search_word: "",
		search_in: "",
		group_by_status: "1,2,3"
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
						{
							id: "county", // เขต
							displayValue$: this.translocoService.selectTranslate("county", {}, "healthPromotion"),
							value: "county"
						},
						{
							id: "employee_code", // รหัสพนักงาน
							displayValue$: this.translocoService.selectTranslate("Employee Code", {}, "healthPromotion"),
							value: "employee_code"
						},
						{
							id: "employee_name", // ชื่อ-นามสกุล
							displayValue$: this.translocoService.selectTranslate("Fullname", {}, "healthPromotion"),
							value: "employee_name"
						}
					]
				} as IFilterGroupSelectSearchConfig
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(
			this.listingTileEnum.SOCIAL_WORK_HEALTHCARE_CENTER_SETTING_MANAGE_MEMBER_LEVEL
		);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.fetchDataList();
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
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	renderStatusName(status: number) {
		const findData = this.statusOptions.find(e => e.id === status);
		if (findData) {
			return findData.value as string;
		}
		return "";
	}

	handleClickEditDetail(row: ManageUsersListModel) {
		this.router.navigate([`edit/${row.id}`], { relativeTo: this.route });
	}

	openEmployeeSearchModal() {
		const dialogRef = this.matDialog.open(ExchangeManagementModalComponent, {
			width: DIALOG_WIDTH_LG,
			autoFocus: false
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.fetchDataList();
				}
			});
	}

	deleteManageUsers = (userId: number) => {
		return this.healthCareWrapperService.deleteManageUsers(`${userId}`);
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
			.getExchangeManagement()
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
				columnLabel: this.translocoService.selectTranslate("Last Modified Date", {}, "healthPromotion"),
				valueFieldPath: ["update_at_buddhist_format"],
				fieldId: "update_at_buddhist_format",
				width: "200px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("healthy_score", {}, "healthPromotion"),
				valueFieldPath: ["amount_health_score"],
				fieldId: "amount_health_score"
			},
			{
				columnLabel: this.translocoService.selectTranslate("MEA Coin", {}, "healthPromotion"),
				valueFieldPath: ["amount_mea_coin"],
				fieldId: "amount_mea_coin"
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

	handleSelectStatusChange(item: ManageUsersListModel, status: string | number | boolean) {
		this.isLoading = true;

		this.healthCareWrapperService
			.getManageUsersDetail(item?.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					let payload = {
						...response,
						status_id: status,
						users: response.users?.map((i: any) => {
							return { id: i?.employee_id };
						})
					};

					let { county, status: _, ...selectedPayload } = payload;

					this.healthCareWrapperService
						.updateManageUsers(selectedPayload)
						.pipe(
							this.pickFirstOrUntil(),
							finalize(() => (this.isLoading = false))
						)
						.subscribe({
							next: () => {
								const message = this.translocoService.translate("user_updated_successfully", {}, "healthPromotion");
								this.utilityService.showSnackBarCloseLabel(message);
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
