import { finalize, of } from "rxjs";

import { AfterViewInit, Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions";
import { PayerCorporatePlanItemForm, PayerCorpPlanIncomeForm } from "@shared/models/forms/payer-corporate-plan.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IIncomeFilter } from "@shared/models/interfaces/filters/IIncomeFilter";
import { IncomeTypeViewModal } from "@shared/models/view/income-type.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IncomeTypeWrapperService } from "@shared/services/local-services/wrapper/income-type-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { PlanDiscountFactoryHistoryLogComponent } from "./plan-discount-factory-history-log/plan-discount-factory-history-log.component";

interface IncomeTypeDiscountViewModal extends IncomeTypeViewModal {
	opd_discount: number | null;
	ipd_discount: number | null;
}

@Component({
	selector: "app-plan-basic-discount-factor-list",
	templateUrl: "./plan-basic-discount-factor-list.component.html",
	styleUrls: ["./plan-basic-discount-factor-list.component.scss"]
})
export class PlanBasicDiscountFactorListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("discountFactorHistoryLogComponent")
	discountFactorHistoryLogComponent!: PlanDiscountFactoryHistoryLogComponent;
	@Input({ required: true }) baseInfoFormControl: FormGroup<PayerCorporatePlanItemForm>;
	@Input() corpItemId: number | null;

	public isEditMode: boolean = false;
	public defaultPageSize: number = DEFAULT_PAGE_SIZE;
	public filterConfig: Array<IFilterConfig> = [];
	public columns: ITableColumn<IncomeTypeDiscountViewModal>[] = [];
	public sessionFilterData: IFilterData;
	public pageConfig: IIncomeFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};
	public isFilterEmpty: boolean = true;
	public listingTileEnum = ListingTileEnum;
	public isLoading: boolean = false;
	public totalItems: number = 0;
	public incomeTypeListData: IncomeTypeDiscountViewModal[] = [];

	public discountFormArray: FormGroup<{ discount: FormArray }>;

	constructor(
		private translocoService: TranslocoService,
		private incomeTypeWrapperService: IncomeTypeWrapperService,
		private utilityService: UtilityService,
		private formBuilder: FormBuilder
	) {
		super();
	}

	ngOnInit(): void {
		this.discountFormArray = this.formBuilder.group({
			discount: this.formBuilder.array([])
		});

		if (this.baseInfoFormControl.controls.income_type_details.length) {
			this.baseInfoFormControl.controls.income_type_details.controls.forEach(row =>
				this.discountFormArray.controls.discount.controls.push(row)
			);
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
			this.setTableConfig();
			this.loadIncomeTypeList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadIncomeTypeList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadIncomeTypeList();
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
							id: "code_id",
							displayValue$: this.translocoService.selectTranslate("code_id", {}, "corporateManagement"),
							value: "code_id"
						},
						{
							id: "english_name",
							displayValue$: this.translocoService.selectTranslate("Income Type name", {}, "corporateManagement"),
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
				fieldId: "s_no",
				width: "5%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("income_id", {}, "corporateManagement"),
				valueFieldPath: ["sequence"],
				fieldId: "sequence",
				width: "7%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("code_id", {}, "corporateManagement"),
				valueFieldPath: ["code_id"],
				fieldId: "code_id",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Income Type name", {}, "corporateManagement"),
				valueFieldPath: ["english_name"],
				fieldId: "english_name",
				width: "21%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("opd_discount_percentage", {}, "payerType"),
				valueFieldPath: ["opd_discount"],
				fieldId: "opd_discount",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ipd_discount_percentage", {}, "payerType"),
				valueFieldPath: ["ipd_discount"],
				fieldId: "ipd_discount",
				width: "15%"
			}
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadIncomeTypeList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public loadIncomeTypeList() {
		this.isLoading = true;

		this.incomeTypeWrapperService
			.getIncomeTypeList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.incomeTypeListData =
						response.content.map(row => ({
							...row,
							opd_discount: null,
							ipd_discount: null
						})) ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.incomeTypeListData.forEach((_data, index) => {
						if (!this.getDiscountFormArray.controls.find(row => row.controls.income_type_id.value === _data.id)) {
							this.getDiscountFormArray.push(this.addCodeFormControl(_data));
						}
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getPaginatedIndex(currentIndex: number): number {
		return (this.pageNumber - 1) * (this.pageConfig.page_size ?? DEFAULT_PAGE_SIZE) + currentIndex;
	}

	public addCodeFormControl(value: IncomeTypeDiscountViewModal) {
		const newFormGroup = this.formBuilder.group(new PayerCorpPlanIncomeForm());

		newFormGroup.patchValue({
			income_type_id: value.id,
			opd_discount: null,
			ipd_discount: null
		});

		return newFormGroup;
	}

	public getFormControlByIndex(data: IncomeTypeDiscountViewModal, type: "opd_discount" | "ipd_discount"): FormControl {
		const rowIndex = this.getDiscountFormArray?.controls.findIndex(
			row => row.controls.income_type_id.value === data.id
		);

		if (rowIndex > -1) {
			return this.getDiscountFormArray?.at(rowIndex).get(type) as FormControl;
		} else {
			return this.addCodeFormControl(data).get(type) as FormControl;
		}
	}

	public get getDiscountFormArray() {
		return this.discountFormArray.get("discount") as FormArray<FormGroup<PayerCorpPlanIncomeForm>>;
	}

	public handleSave() {
		this.isEditMode = false;

		this.baseInfoFormControl.controls.income_type_details.clear();

		this.getDiscountFormArray.controls.forEach(row => {
			if (row.controls.opd_discount.value || row.controls.ipd_discount.value) {
				this.baseInfoFormControl.controls.income_type_details.push(row);
			}
		});
	}

	public handleCancel() {
		this.isEditMode = false;
	}

	public historyLogClicked(discountFactorId: number = 0) {
		this.getDiscountFactorHistoryLogComponent(discountFactorId);
		this.discountFactorHistoryLogComponent.toggleDrawer();
	}

	private getDiscountFactorHistoryLogComponent(discountFactorId: number) {
		const labGroupHistoryLogs = this.formateLabGroupHistoryLogs(sampleData);
		this.discountFactorHistoryLogComponent.historyLogList = labGroupHistoryLogs;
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
