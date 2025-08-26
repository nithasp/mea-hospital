import { finalize, Observable, of, Subscribable } from "rxjs";

import { AfterViewInit, Component, EventEmitter, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH_SM, PAGE_SIZE_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IPayerCorpDiscountDetail } from "@shared/models/interfaces/http/IPayerCompanyContractMgmt";
import { PayerCorpPlanItemViewModel } from "@shared/models/view/payer-company-contract-mgmt.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { FormDuplicationServiceService } from "../../shared/services/form-duplication-service.service";
import { DuplicateFormCorporatePlanComponent } from "../company-management-plan-create/duplicate-form-corporate-plan/duplicate-form-corporate-plan.component";

@Component({
	selector: "app-company-management-plan-view",
	templateUrl: "./company-management-plan-view.component.html",
	styleUrls: ["./company-management-plan-view.component.scss"]
})
export class CompanyManagementPlanViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("seq_order") seq_order: TemplateRef<any>;
	@ViewChild("corpPlanViewDrawer") corpPlanViewDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{
		actionType: string;
		viewModalData: PayerCorpPlanItemViewModel;
	}> = new EventEmitter<{ actionType: string; viewModalData: PayerCorpPlanItemViewModel }>();

	public viewModalData: PayerCorpPlanItemViewModel;

	public showEdit: boolean = true;
	public showDelete: boolean = false;
	public statusEnum = StatusEnum;
	filterConfigSearch: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	public isFilterEmpty: boolean = true;

	public defaultPageSize: number = PAGE_SIZE_SM;

	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: this.defaultPageSize
	};

	columns: ITableColumn<IPayerCorpDiscountDetail>[] = [];
	totalItems$: Observable<number> | Subscribable<number> | Promise<number>;
	totalItems: number;
	isLoading: boolean;

	constructor(
		private translocoService: TranslocoService,
		private payerService: PayerTypeWrapperService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private formDuplicationService: FormDuplicationServiceService
	) {
		super();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public toggleDrawer() {
		this.corpPlanViewDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

	handleFiltersSearch(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.FilterConfig(filterData);
		this.fetchIncomeList();
	}

	FilterConfig(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public setFilterConfig() {
		this.filterConfigSearch = [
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
							id: "code_id",
							displayValue$: this.translocoService.selectTranslate("Code ID", {}, "payerType"),
							value: "code_id"
						},
						{
							id: "english_name",
							displayValue$: this.translocoService.selectTranslate("Income Type Name", {}, "payerType"),
							value: "english_name"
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
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "seq_order",
				cellTemplate: this.seq_order
			},
			{
				columnLabel: this.translocoService.selectTranslate("income_id", {}, "corporateManagement"),
				valueFieldPath: ["income_type_id", "sequence"],
				fieldId: "sequence",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("code_id", {}, "corporateManagement"),
				valueFieldPath: ["income_type_id", "code_id"],
				fieldId: "code_id",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("name_en", {}, "corporateManagement"),
				valueFieldPath: ["income_type_id", "english_name"],
				fieldId: "english_name",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("opd_discount_percentage", {}, "payerType"),
				valueFieldPath: ["opd_discount"],
				fieldId: "opd_discount",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("ipd_discount_percentage", {}, "payerType"),
				valueFieldPath: ["ipd_discount"],
				fieldId: "ipd_discount",
				sortable: true
			}
		];
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.fetchIncomeList();
	}

	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.fetchIncomeList();
	}

	public openDuplicateItemModal() {
		const formData = this.viewModalData;
		console.log("formDataformDataformDataformData", formData);
		this.formDuplicationService.updateFormData(formData);
		this.matDialog
			.open(DuplicateFormCorporatePlanComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				panelClass: "discount-plane-item-duplicate-panel"
			})
			.afterClosed()
      .pipe(this.pickFirstOrUntil())
			.subscribe((result: any) => {});
	}

	public formatStartEndDate(date: string, type: string) {
		return type == "start" ? date + " 00:00" : date + " 23:59";
	}

	public fetchIncomeList() {
		this.isLoading = true;
		this.payerService
			.getIncomeDiscountList({ ...this.pageConfig, plan_id: this.viewModalData.id }, "company_contract_management")
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.viewModalData.income_type_details = response?.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
