import { finalize, Observable, of, Subscribable } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions";
import {
	PayerCorporatePlanItemForm,
	PayerCorporatePlanItemFormModel,
	PayerCorpPlanIncomeForm
} from "@shared/models/forms/payer-corporate-plan.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { PayerCorpPlanItemViewModel } from "@shared/models/view/payer-company-contract-mgmt.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { FormDuplicationServiceService } from "../../shared/services/form-duplication-service.service";
import { DuplicateFormCorporatePlanComponent } from "../company-management-plan-create/duplicate-form-corporate-plan/duplicate-form-corporate-plan.component";
import { CompanyManagementPlanViewComponent } from "../company-management-plan-view/company-management-plan-view.component";

@Component({
	selector: "app-company-management-plan-list",
	templateUrl: "./company-management-plan-list.component.html",
	styleUrls: ["./company-management-plan-list.component.scss"]
})
export class CompanyManagementPlanListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("action") action: TemplateRef<any>;
	@ViewChild("status") status: TemplateRef<any>;
	@ViewChild("viewDrawerComponent") viewDrawerComponent: CompanyManagementPlanViewComponent;

	public statusEnum = StatusEnum;
	public corporateItemId: any;
	public updatedAt: string | undefined;
	public updatedByName: string | undefined;
	public isLoading: boolean;
	public basicItemFormGroup: FormGroup<any>;

	filterConfigSearch: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;

	columns: ITableColumn<PayerCorpPlanItemViewModel>[] = [];
	totalItems$: Observable<number> | Subscribable<number> | Promise<number>;
	totalItems: number = 0;

	corporateListData: PayerCorpPlanItemViewModel[];
	public payerCorpPlanItemFormGroup: FormGroup<PayerCorporatePlanItemForm>;

	public infoId: number;
	public companyId: string;

	public pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private payerService: PayerTypeWrapperService,
		private translocoService: TranslocoService,
		private router: Router,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private activateRoute: ActivatedRoute,
		private formDuplicationService: FormDuplicationServiceService
	) {
		super();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (params?.id) {
				this.infoId = Number(params.id);
				this.companyId = params.company_id;
				this.pageConfig.information_id = this.infoId;
			}
		});
		this.setFilterConfig();
		this.loadList();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	loadList() {
		this.isLoading = true;

		this.payerService
			.getCorporatePlanList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.corporateListData = response?.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	handleFiltersSearch(filterData: IFilterData) {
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
							id: "plan_code",
							displayValue$: this.translocoService.selectTranslate("Plan Code", {}, "payerType"),
							value: "plan_code"
						},
						{
							id: "plan_name",
							displayValue$: this.translocoService.selectTranslate("Plan Name", {}, "payerType"),
							value: "plan_name"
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
				columnLabel: of("Plan Code"),
				valueFieldPath: ["plan_code"],
				fieldId: "plan_code",
				width: "10%"
			},
			{
				columnLabel: of("Plan Name"),
				valueFieldPath: ["plan_name"],
				fieldId: "plan_name",
				width: "20%"
			},
			{
				columnLabel: of("Payment By"),
				valueFieldPath: ["payment_by", "name"],
				fieldId: "payment_by",
				width: "10%"
			},
			{
				columnLabel: of("Reimbursement Model "),
				valueFieldPath: ["reimbursement_model", "name"],
				fieldId: "reimbursement_model",
				width: "15%"
			},
			{
				columnLabel: of("Discount Type"),
				valueFieldPath: null,
				fieldId: "discount_factor_type",
				width: "10%"
			},
			{
				columnLabel: of("Plan Start Date"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "10%"
			},
			{
				columnLabel: of("Plan End Date"),
				valueFieldPath: ["end_date"],
				fieldId: "end_date",
				width: "10%"
			},
			{
				columnLabel: of("Status"),
				valueFieldPath: ["is_active"],
				fieldId: "status",
				width: "5%"
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "5%",
				cellTemplate: this.action,
				pinned: "right",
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

	onSubmitCompanyItem() {
		// throw new Error('Method not implemented.');
	}

	onViewActionClick(data: PayerCorpPlanItemViewModel) {
		this.viewDrawerComponent.viewModalData = data;
		this.payerService
			.getCorporatePlanListById(data.id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.viewDrawerComponent.viewModalData = response;
					this.viewDrawerComponent.toggleDrawer();
					this.viewDrawerComponent.fetchIncomeList();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
	public viewActionEvent(event: any) {
		this.viewDrawerComponent.toggleDrawer();
		if (event.actionType == "edit") {
			this.addViewPlan(true, event.viewModalData);
		}
	}

	addViewPlan(isEditMode: boolean, data: PayerCorpPlanItemViewModel | null = null) {
		if (isEditMode) {
			this.router.navigate([
				`/payer-type/company-contract-management/${this.infoId}/${this.companyId}/plan/${data?.id}/update`
			]);
		} else {
			this.router.navigate([`/payer-type/company-contract-management/${this.infoId}/${this.companyId}/plan/create`]);
		}
	}

	onUploadPlan() {
		// TODO:
	}

	public onEditActionEvent(row: PayerCorpPlanItemViewModel) {
		// TODO:
	}

	onDownloadPlan() {
		// TODO:
	}

	public openDuplicateItemModal(row: any) {
		this.payerCorpPlanItemFormGroup = this.fb.group<PayerCorporatePlanItemForm>(new PayerCorporatePlanItemForm());
		this.payerCorpPlanItemFormGroup.controls.company_id.setValue(this.companyId);
		this.payerCorpPlanItemFormGroup.controls.id.setValue(row.id);
		this.payerService
			.getCorporatePlanListById(row.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.updatedAt = response.updated_at;
					this.updatedByName = response.updated_by_name;
					const mappedData = PayerCorporatePlanItemFormModel.mapFromViewModel(response);

					this.payerCorpPlanItemFormGroup.patchValue(mappedData);

					mappedData?.income_type_details?.map(row => {
						const formGroup = this.fb.group(new PayerCorpPlanIncomeForm());

						formGroup.patchValue(row);

						this.payerCorpPlanItemFormGroup.controls.income_type_details.push(formGroup);
					});

					this.formService.setInitialFormValue(this.payerCorpPlanItemFormGroup.getRawValue());

					this.formDuplicationService.updateFormData(this.payerCorpPlanItemFormGroup.getRawValue());
					this.matDialog
						.open(DuplicateFormCorporatePlanComponent, {
							width: MODAL_WIDTH_SM,
							autoFocus: false,
							panelClass: "discount-plane-item-duplicate-panel"
						})
						.afterClosed()
            .pipe(this.pickFirstOrUntil())
						.subscribe((result: any) => {});
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
}
