import { finalize } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IGovernmentManagement } from "@shared/models/interfaces/http/IGovernmentManagement";
import { GovernmentManagementViewModel } from "@shared/models/view/government-management.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { GovernmentManagementViewComponent } from "../government-management-view/government-management-view.component";

@Component({
	selector: "app-government-management-list",
	templateUrl: "./government-management-list.component.html",
	styleUrls: ["./government-management-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerGovernmentManagement" }]
})
export class GovernmentManagementListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("contactPersonTemplate") contactPersonTemplate!: TemplateRef<any>;
	@ViewChild("governmentMgmentViewComponent") governmentMgmentViewComponent: GovernmentManagementViewComponent;

	public isLoading = true;
	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public sessionFilterData: IFilterData;
	public columns: ITableColumn<IGovernmentManagement>[] = [];
	public governmentItemList: GovernmentManagementViewModel[] = [];
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.PAYERTYPE_GOVERNMENT_MANAGEMENT);
	public filterConfig: Array<IFilterConfig> = [];
	public isFilterEmpty: boolean = true;
	public listingTileEnum = ListingTileEnum;
	public showIsActive = new FormControl<boolean>(false);
	public statusEnum = StatusEnum;

	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private router: Router,
		private governmentManagementWrapperServices: GovernmentManagementWrapperServices
	) {
		super();
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadGovernmentItemList();
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	public loadGovernmentItemList() {
		this.isLoading = true;
		this.governmentManagementWrapperServices
			.getAllGovernmentInformationItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.governmentItemList = response?.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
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
							id: "company_id",
							displayValue$: this.translocoService.selectTranslate("government_id", {}, "payerGovernmentManagement"),
							value: "company_id"
						},
						{
							id: "company_name",
							displayValue$: this.translocoService.selectTranslate("government_name", {}, "payerGovernmentManagement"),
							value: "company_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("government_id", {}, "payerGovernmentManagement"),
				valueFieldPath: ["goverment_id"],
				fieldId: "goverment_id",
				sortable: true,
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("government_name", {}, "payerGovernmentManagement"),
				valueFieldPath: ["goverment_name"],
				fieldId: "company_name",
				sortable: true,
				width: "43%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("contact_person", {}, "payerGovernmentManagement"),
				valueFieldPath: ["contact_details_list"],
				fieldId: "contact_details_list",
				cellTemplate: this.contactPersonTemplate,
				class: "align-middle",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("hq_email_id", {}, "payerGovernmentManagement"),
				valueFieldPath: ["head_quarters", "email"],
				fieldId: "head_quarters",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "payerGovernmentManagement"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				width: "10%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "payerGovernmentManagement"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "payerGovernmentManagement"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadGovernmentItemList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public isShowActiveList() {
		if (this.showIsActive.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadGovernmentItemList();
	}

	public openGovernmentItemCreate() {
		this.router.navigate(["/payer-type/government-management/create"]);
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadGovernmentItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadGovernmentItemList();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public onEditClicked(data: GovernmentManagementViewModel) {
		this.router.navigateByUrl(`/payer-type/government-management/${data.id}/${data.goverment_id}/update`);
	}

	public onViewActionClick(type: GovernmentManagementViewModel) {
		this.governmentManagementWrapperServices
			.getGovernmentInformationItemById(type.id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.governmentMgmentViewComponent.viewModalData = response;
					this.governmentMgmentViewComponent.showInfoEdit = true;
					this.governmentMgmentViewComponent.showInfoDelete = false;
					this.governmentMgmentViewComponent.showPlanEdit = true;
					this.governmentMgmentViewComponent.showPlanDelet = false;
					this.governmentMgmentViewComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public governmentMgmetViewActionEvent(event: { actionType: string; viewModalData: GovernmentManagementViewModel }) {
		this.governmentMgmentViewComponent.toggleDrawer();
		if (event.actionType == "INFO_EDIT") {
			this.onEditClicked(event.viewModalData);
		}
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("government_management", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("payer_type", {}, "breadcrumb"),
					url: "/payer-type/government-management"
				},
				{
					label: this.translocoService.selectTranslate("government_management", {}, "breadcrumb"),
					url: "/payer-type/government-management"
				}
			]
		});
	}
}
