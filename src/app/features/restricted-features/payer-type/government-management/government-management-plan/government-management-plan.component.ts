import { finalize, Observable, of, Subscribable } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import {
	PayerGovernmentPlanIncomeForm,
	PayerGovernmentPlanItemForm,
	PayerGovernmentPlanItemFormModel
} from "@shared/models/forms/payer-government-plan.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { PayerGovenmentPlanItemViewModel } from "@shared/models/view/payer-govenment-mgmt-plan";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { FormDuplicationServiceService } from "../../shared/services/form-duplication-service.service";

import { GovernmentDuplicateFormPlanComponent } from "./government-plan-create/government-duplicate-form-plan/government-duplicate-form-plan.component";
import { GovernmentPlanViewComponent } from "./government-plan-view/government-plan-view.component";

@Component({
	selector: "app-government-management-plan",
	templateUrl: "./government-management-plan.component.html",
	styleUrls: ["./government-management-plan.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerGovernmentManagement" }]
})
export class GovernmentManagementPlanComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("viewDrawerComponent") viewDrawerComponent: GovernmentPlanViewComponent;
	@ViewChild("action") action: TemplateRef<any>;
	@ViewChild("status") status: TemplateRef<any>;

	public statusEnum = StatusEnum;
	public govenmentPlanItemId: any;
	public updatedAt: string | undefined;
	public updatedByName: string | undefined;
	public isLoading: boolean;
	public basicItemFormGroup: FormGroup<any>;
	public planItemFormGroup: FormGroup<PayerGovernmentPlanItemForm>;

	filterConfigSearch: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;

	columns: ITableColumn<PayerGovenmentPlanItemViewModel>[] = [];
	totalItems$: Observable<number> | Subscribable<number> | Promise<number>;
	totalItems: number;

	govenmentPlanListData: PayerGovenmentPlanItemViewModel[];

	public pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public infoId: number;
	public companyId: string;

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private GovenmentManagementWrapperServices: GovernmentManagementWrapperServices,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private router: Router,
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
			if (params?.company_id) {
				this.infoId = params.id;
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
		this.GovenmentManagementWrapperServices.getgovenmentPlanList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.govenmentPlanListData = response?.content ?? [];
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

	// TODO::
	public viewActionEvent(event: any) {
		this.viewDrawerComponent.toggleDrawer();
		if (event.actionType == "edit") {
			this.addViewPlan(true, event.viewModalData);
		}
	}
	public onEditActionEvent(row: any) {}
	onViewActionClick(data: PayerGovenmentPlanItemViewModel) {
		this.viewDrawerComponent.viewModalData = data;
		this.viewDrawerComponent.toggleDrawer();
	}

	public addViewPlan(isEditMode: boolean, data: PayerGovenmentPlanItemViewModel | null = null) {
		if (isEditMode) {
			this.router.navigate([
				`/payer-type/government-management/${this.infoId}/${this.companyId}/plan/${data?.id}/update`
			]);
		} else {
			this.router.navigate([`/payer-type/government-management/${this.infoId}/${this.companyId}/plan/create`]);
		}
	}

	onDownloadPlan() {}
	public openDuplicateItemModal(row: any) {
		this.planItemFormGroup = this.fb.group<PayerGovernmentPlanItemForm>(new PayerGovernmentPlanItemForm());
		this.planItemFormGroup.controls.company_id.setValue(this.companyId);
		this.planItemFormGroup.controls.id.setValue(row.id);
		this.GovenmentManagementWrapperServices.getGovenmentPlanItemById(row.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.updatedAt = response.updated_at;
					this.updatedByName = response.updated_by_name;
					const mappedData = PayerGovernmentPlanItemFormModel.mapFromViewModel(response);

					this.planItemFormGroup.patchValue(mappedData);

					mappedData?.income_type_details?.map(row => {
						const formGroup = this.fb.group(new PayerGovernmentPlanIncomeForm());

						formGroup.patchValue(row);

						this.planItemFormGroup.controls.income_type_details.push(formGroup);
					});

					this.formService.setInitialFormValue(this.planItemFormGroup.getRawValue());
					this.formDuplicationService.updateFormData(this.planItemFormGroup.getRawValue());
					this.matDialog
						.open(GovernmentDuplicateFormPlanComponent, {
							width: MODAL_WIDTH_SM,
							autoFocus: false,
							panelClass: "discount-plane-item-duplicate-panel",
							data: {
								company_id: this.companyId
							}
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
	onSubmitCompanyItem() {}
}
