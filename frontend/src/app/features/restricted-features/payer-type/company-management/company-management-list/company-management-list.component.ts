import { finalize, Observable, of, Subscribable } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions";
import { IErrorHandlerConfig } from "@shared/models/interfaces/base/IErrorHandlerConfig";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { PayerCompanyContractMgtItemViewModel } from "@shared/models/view/payer-company-contract-mgmt.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { CompanyManagementViewComponent } from "../company-management-view/company-management-view.component";

@Component({
	selector: "app-company-management-list",
	templateUrl: "./company-management-list.component.html",
	styleUrls: ["./company-management-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerType" }]
})
export class CompanyManagementListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("action") action: TemplateRef<any>;
	@ViewChild("status") status: TemplateRef<any>;
	@ViewChild("contactPersonTemplate") contactPersonTemplate: TemplateRef<any>;
	@ViewChild("headQuartersEmail") headQuartersEmail: TemplateRef<any>;
	@ViewChild("companyContractViewComponent") companyContractViewComponent: CompanyManagementViewComponent;

	public statusEnum = StatusEnum;
	public showActiveItems = new FormControl<boolean>(false);
	public sessionFilterData: IFilterData;
	columns: any = [];
	filterConfig: IFilterConfig[];

	listingTileEnum: ListingTileEnum;
	isFilterEmpty: boolean = true;
	pageNumber: any;
	isLoading: boolean;
	totalItems$: Observable<number> | Subscribable<number> | Promise<number>;
	totalItems: number = 0;

	currentPDFUrl: any;
	errorHandlerConfig: IErrorHandlerConfig;

	pageConfig: any = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE
	};

	CompanyContractdata: PayerCompanyContractMgtItemViewModel[];

	constructor(
		private PayerService: PayerTypeWrapperService,
		private cdRef: ChangeDetectorRef,
		private translocoService: TranslocoService,
		private router: Router,
		private utilityService: UtilityService,
		private breadcrumbV2: BreadcrumbV2Helper
	) {
		super();
	}

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadList();
	}

	ngOnInit(): void {
		// this.setFilterPage(this.pageConfig, data);
		this.setFilterConfig();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadList();
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	loadList() {
		this.isLoading = true;
		this.PayerService.getCorpContractList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.CompanyContractdata = response?.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Company ID"),
				valueFieldPath: ["companyID"],
				fieldId: "company_id",
				width: "10%"
			},
			{
				columnLabel: of("Company Name"),
				valueFieldPath: ["companyName"],
				fieldId: "companyName",
				width: "30%"
			},
			{
				columnLabel: of("Contact Person"),
				cellTemplate: this.contactPersonTemplate,
				fieldId: "contactPersons",
				width: "10%"
			},
			{
				columnLabel: of("HQ Email ID"),
				valueFieldPath: ["headQuartersAddress"],
				fieldId: "headQuartersAddress",
				cellTemplate: this.headQuartersEmail,
				width: "10%"
			},
			{
				columnLabel: of("Status"),
				valueFieldPath: ["isactiveStatus"],
				fieldId: "isactiveStatus",
				cellTemplate: this.status,
				width: "10%"
			},
			{
				columnLabel: of("Start Date"),
				valueFieldPath: ["startDate"],
				fieldId: "startDate",
				width: "10%"
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "5%",
				cellTemplate: this.action,
				show: true
			}
		];
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadList();
	}

	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadList();
	}

	public setFilterConfig() {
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
							displayValue$: this.translocoService.selectTranslate("company_id", {}, "payerType"),
							value: "company_id"
						},
						{
							id: "company_name",
							displayValue$: this.translocoService.selectTranslate("company_name", {}, "payerType"),
							value: "company_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.FilterConfig(filterData);
		this.loadList();
	}
	FilterConfig(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	onViewActionClick(data: any) {
		this.PayerService.getCorpContractCompanieDetail(data.id, this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					this.totalItems = response?.total_elements ?? 0;
					this.companyContractViewComponent.viewModalData = response || {};
					this.companyContractViewComponent.showEdit = true;
					this.companyContractViewComponent.showDelete = false;
					this.companyContractViewComponent.toggleDrawer();
				},
				error: (err: any) => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public viewActionEvent(event: any) {
		this.companyContractViewComponent.toggleDrawer();
		if (event.actionType == "history-log") {
			// this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.editItem(event.viewModalData);
		}
	}

	addNewCompany() {
		this.router.navigate(["/payer-type/company-contract-management/create"]);
	}

	editItem(data: PayerCompanyContractMgtItemViewModel) {
		this.router.navigate([`/payer-type/company-contract-management/${data.id}/${data.companyID}/update`]);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("company_contract_management", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("payer_type", {}, "breadcrumb"),
					url: "/payer-type/company-contract-management"
				},
				{
					label: this.translocoService.selectTranslate("company_contract_management", {}, "breadcrumb"),
					url: "/payer-type/company-contract-management"
				}
			]
		});
	}
}
