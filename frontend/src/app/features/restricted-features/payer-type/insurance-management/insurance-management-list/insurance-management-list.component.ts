import { finalize } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IInsuranceManagement } from "@shared/models/interfaces/http/IInsuranceManagement";
import { IncomeTypeViewModal } from "@shared/models/view/income-type.view";
import { InsuranceManagementViewModel } from "@shared/models/view/insurance-management.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InsuranceManagementWrapperServices } from "@shared/services/local-services/wrapper/insurance-management-wrapper.services";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { InsuranceManagementHistoryLogsComponent } from "../insurance-management-history-logs/insurance-management-history-logs.component";
import { InsuranceManagementViewComponent } from "../insurance-management-view/insurance-management-view.component";

@Component({
	selector: "app-insurance-management-list",
	templateUrl: "./insurance-management-list.component.html",
	styleUrls: ["./insurance-management-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerInsuranceManagement" }]
})
export class InsuranceManagementListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("contactPersonTemplate") contactPersonTemplate!: TemplateRef<any>;
	@ViewChild("insuranceManagementViewComponent") insuranceManagementViewComponent: InsuranceManagementViewComponent;
	@ViewChild("HistoryLogComponent")
	HistoryLogComponent!: InsuranceManagementHistoryLogsComponent;

	public isLoading = true;
	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public sessionFilterData: IFilterData;
	public columns: ITableColumn<IInsuranceManagement>[] = [];
	// to set type
	public insuranceItemList: InsuranceManagementViewModel[] = [];
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.PAYERTYPE_INSURANCE_MANAGEMENT);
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
		private insuranceManagementWrapperServices: InsuranceManagementWrapperServices
	) {
		super();
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadInsuranceItemList();
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	public loadInsuranceItemList() {
		this.isLoading = true;
		this.insuranceManagementWrapperServices
			.getAllInsuranceItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.insuranceItemList = response?.content ?? [];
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
							displayValue$: this.translocoService.selectTranslate("company_id", {}, "payerInsuranceManagement"),
							value: "company_id"
						},
						{
							id: "company_name",
							displayValue$: this.translocoService.selectTranslate("company_name", {}, "payerInsuranceManagement"),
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
				columnLabel: this.translocoService.selectTranslate("company_id", {}, "payerInsuranceManagement"),
				valueFieldPath: ["company_id"],
				fieldId: "company_id",
				sortable: true,
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("company_name", {}, "payerInsuranceManagement"),
				valueFieldPath: ["company_name"],
				fieldId: "company_name",
				sortable: true,
				width: "43%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("contact_person", {}, "payerInsuranceManagement"),
				valueFieldPath: ["contact_details_list"],
				fieldId: "contact_details_list",
				cellTemplate: this.contactPersonTemplate,
				class: "align-middle",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("hq_email_id", {}, "payerInsuranceManagement"),
				valueFieldPath: ["head_quarters", "email"],
				fieldId: "head_quarters",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "payerInsuranceManagement"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				width: "10%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpSupplyCatalog"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpSupplyCatalog"),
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
		this.loadInsuranceItemList();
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
		this.loadInsuranceItemList();
	}

	public openInsuranceItemCreate(isEditMode: boolean, data: InsuranceManagementViewModel | null = null) {
		if (isEditMode) {
			this.router.navigate([`/payer-type/insurance-management/${data?.id}/${data?.company_id}/update`]);
		} else {
			this.router.navigate(["/payer-type/insurance-management/create"]);
		}
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadInsuranceItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadInsuranceItemList();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("insurance_management", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("payer_type", {}, "breadcrumb"),
					url: "/payer-type/insurance-management"
				},
				{
					label: this.translocoService.selectTranslate("insurance_management", {}, "breadcrumb"),
					url: "/payer-type/insurance-management"
				}
			]
		});
	}

	public onViewActionClick(type: InsuranceManagementViewModel) {
		this.insuranceManagementWrapperServices
			.getInsuranceItemById(type.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.insuranceManagementViewComponent.viewModalData = { ...response };
					this.insuranceManagementViewComponent.showEdit = true;
					this.insuranceManagementViewComponent.showDelete = false;
					this.insuranceManagementViewComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public insuranceItemViewActionEvent(event: any) {
		if (event.actionType == "history-log") {
			// this.viewHistoryLog(event.viewModalData.id);
		} else if (event.actionType == "edit") {
			this.onEditClicked(event.viewModalData.id);
		}
	}

	public onEditClicked(id: number) {
		this.router.navigateByUrl(`/payer-type/insurance-management/${id}`);
	}

	public historyLogClicked(discountFactorId: number = 0) {
		this.getDiscountFactorHistoryLogComponent(discountFactorId);
		this.HistoryLogComponent.toggleDrawer();
	}

	private getDiscountFactorHistoryLogComponent(discountFactorId: number) {
		const labGroupHistoryLogs = this.formateLabGroupHistoryLogs(sampleData);
		this.HistoryLogComponent.historyLogList = labGroupHistoryLogs;
	}

	private formateLabGroupHistoryLogs(labGroupLogs: IncomeTypeDiscountViewModal[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [];
		labGroupLogs.forEach((element: IncomeTypeDiscountViewModal) => {
			lists.push({
				title: `${element.updated_at} by ${element.updated_by_name ?? "N/A"}`,
				columns: [
					{
						name: "",
						value: element
					}
				],
				panelExpanded: false
			});
		});
		return lists;
	}
}
interface IncomeTypeDiscountViewModal extends IncomeTypeViewModal {
	opd_discount: number | null;
	ipd_discount: number | null;
}

const sampleData: IncomeTypeDiscountViewModal[] = [
	{
		id: 1,
		is_active: 1,
		type: [1, 2],
		json_column: '{"key": "value"}',
		sequence: "ABC",
		sequence_code: 123,
		code_id: 456,
		english_name: "Sample English Name 1",
		regional_name: "Sample Regional Name 1",
		drg_income_group: "Sample DRG Income Group 1",
		sso_income_group_no: 789,
		sso_income_group: "Sample SSO Income Group 1",
		chi_income_group: "Sample CHI Income Group 1",
		nk2_income_group: "Sample NK2 Income Group 1",
		charge_item_income_group: "Sample Charge Item Income Group 1",
		ssn_income_group: "Sample SSN Income Group 1",
		int_income_group: "Sample INT Income Group 1",
		type_name: [
			{ id: 101, name: "Type 1" },
			{ id: 102, name: "Type 2" }
		],
		updated_at: "2024-01-16T12:34:56Z",
		updated_by: "user1",
		updated_by_name: "User One",
		opd_discount: 10.5,
		ipd_discount: 5.5
	},
	{
		id: 2,
		is_active: 0,
		type: [3, 4],
		json_column: '{"key": "another_value"}',
		sequence: "XYZ",
		sequence_code: 789,
		code_id: 123,
		english_name: "Sample English Name 2",
		regional_name: "Sample Regional Name 2",
		drg_income_group: "Sample DRG Income Group 2",
		sso_income_group_no: 456,
		sso_income_group: "Sample SSO Income Group 2",
		chi_income_group: "Sample CHI Income Group 2",
		nk2_income_group: "Sample NK2 Income Group 2",
		charge_item_income_group: "Sample Charge Item Income Group 2",
		ssn_income_group: "Sample SSN Income Group 2",
		int_income_group: "Sample INT Income Group 2",
		type_name: [
			{ id: 103, name: "Type 3" },
			{ id: 104, name: "Type 4" }
		],
		updated_at: "2024-01-17T08:45:12Z",
		updated_by: "user2",
		updated_by_name: "User Two",
		opd_discount: 8.5,
		ipd_discount: 7.5
	}
];
