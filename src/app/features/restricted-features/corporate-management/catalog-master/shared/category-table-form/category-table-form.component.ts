import { finalize, Subject, takeUntil } from "rxjs";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import {
	CorpCatalogCategoryForm,
	CorpCatalogCategoryFormModel,
	CorpCatalogSubCategoryForm,
	CorpCatalogSubCategoryFormModel
} from "@shared/models/forms/corp-catalog-category.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { CorpCatalogCategoryPayload } from "@shared/models/payload/corp-catalog-category-payload";
import { CorpCatalogCategoryViewModel } from "@shared/models/view/corp-catalog-category.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

@Component({
	selector: "app-category-table-form",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		GenericTableModule,
		IconComponent,
		ButtonComponent,
		InputTextComponent,
		InputSlideToggleComponent,
		PageFiltersComponent
	],
	templateUrl: "./category-table-form.component.html",
	styleUrls: ["./category-table-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class CategoryTableFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() module: string;

	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		module: ""
	};

	public pagefilterConfig: any = {
		search_in: "",
		search_text: ""
	};
	public totalItems: number = 0;
	private unSub$: Subject<void> = new Subject<void>();
	private deletedItems: number[] = [];
	private deletedSubCategories: number[] = [];
	public columns: any[] = [];
	private categoryList: CorpCatalogCategoryViewModel[];
	public form: FormGroup = this.fb.group({ category: this.fb.array([]) });
	private formService;
	public showActiveItems = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };
	public isFilterEmpty: boolean = true;
	public filterConfig: Array<IFilterConfig> = [];

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private corpCatalogMasterWrapperService: CorpCatalogMasterWrapperService,
		private catalogMasterStateService: CatalogMasterStateService,
		private fb: FormBuilder,
		private route: ActivatedRoute
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.route.queryParams.pipe(this.pickUntil()).subscribe(params => {
			this.module = params["module"];
			this.pageConfig.module = params["module"];
		});

		this.catalogMasterStateService._isValidationTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				this.form.markAllAsTouched();

				const isFormValid = this.form.valid;

				if (!isFormValid) this.utilityService.scrollToError();

				this.catalogMasterStateService.setFormValid(isFormValid);
			}
		});

		this.catalogMasterStateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				const isFormValid = this.form.valid;

				if (isFormValid) this.saveCategory();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
			this.loadCategoryList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadCategoryList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadCategoryList();
	}

	public addRow() {
		this.form.markAllAsTouched();

		let formData = this.fb.group<CorpCatalogCategoryForm>(new CorpCatalogCategoryForm());

		const subCategoryForm = formData.get("sub_category_list") as FormArray;

		subCategoryForm.push(this.fb.group<CorpCatalogSubCategoryForm>(new CorpCatalogSubCategoryForm()));

		this.rowsData.push(formData);
	}

	public removeRow(index: number, categoryId: number) {
		this.rowsData.removeAt(index);
		this.rowsData.markAsDirty();
		if (categoryId) this.deletedItems.push(categoryId);
		
	}

	get rowsData(): FormArray {
		return this.form.get("category") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addSubCategory(index: number) {
		const subCategoryForm = this.rowsData.controls[index].get("sub_category_list") as FormArray;

		subCategoryForm.push(this.fb.group<CorpCatalogSubCategoryForm>(new CorpCatalogSubCategoryForm()));
	}

	public removeSubCategoryRow(categoryIndex: number, subCategoryIndex: number, subCategoryID: number) {
		const subCategoryForm = this.rowsData.controls[categoryIndex].get("sub_category_list") as FormArray;
		this.rowsData.markAsDirty();

		subCategoryForm.removeAt(subCategoryIndex);

		if (subCategoryID) this.deletedSubCategories.push(subCategoryID);
	}

	public categoryStatusChange(data: MatSlideToggleChange, index: number) {
		const subCategoryForm = this.rowsData.controls[index].get("sub_category_list") as FormArray;

		subCategoryForm.controls.forEach(row => {
			row.patchValue({
				is_active: data.checked
			});
		});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("category", {}, "corpCatalogMaster"),
				valueFieldPath: ["category_name"],
				fieldId: "category_name",
				class: "align-top"
			},
			{
				columnLabel: this.translocoService.selectTranslate("sub_category", {}, "corpCatalogMaster"),
				valueFieldPath: ["sub_category_list"],
				fieldId: "sub_category_list",
				class: "align-top"
			},
			{
				columnLabel: this.translocoService.selectTranslate("description", {}, "corpCatalogMaster"),
				valueFieldPath: ["category_description"],
				fieldId: "category_description",
				class: "align-top"
			},
			{
				columnLabel: this.translocoService.selectTranslate("sub_category_status", {}, "corpCatalogMaster"),
				valueFieldPath: ["sub_category_is_active"],
				fieldId: "sub_category_is_active",
				class: "align-top",
				width: "6rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("category_status", {}, "corpCatalogMaster"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				class: "align-top",
				width: "6rem"
			}
		];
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
							id: "category_name",
							displayValue$: this.translocoService.selectTranslate("category", {}, "corpCatalogMaster"),
							value: "category_name"
						},
						{
							id: "sub_category",
							displayValue$: this.translocoService.selectTranslate("sub_category", {}, "corpCatalogMaster"),
							value: "sub_category"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadCategoryList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		this.pagefilterConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pagefilterConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on,
			module: this.pageConfig.module
		};
		this.pageConfig = defaultKeys;
	}

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadCategoryList();
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public loadCategoryList() {
		this.isLoading = true;

		this.pageConfig.module = this.module;

		this.corpCatalogMasterWrapperService
			.getCategoriesAll(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.categoryList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ category: this.fb.array([]) });

					this.categoryList.forEach((row: CorpCatalogCategoryViewModel) => {
						this.corpCatalogMasterWrapperService
							.getSubCategories(row.id)
							.pipe(this.pickFirstOrUntil())
							.subscribe({
								next: (subCatResponse: any) => {
									row.sub_category_list = subCatResponse;

									const mappedData = CorpCatalogCategoryFormModel.mapFromViewModel(row);

									let formData = this.fb.group<CorpCatalogCategoryForm>(new CorpCatalogCategoryForm());

									formData.patchValue(mappedData);

									const subCategoryForm = formData.get("sub_category_list") as FormArray;

									if (subCatResponse.length == 0) {
										let formData = this.fb.group<CorpCatalogSubCategoryForm>(new CorpCatalogSubCategoryForm());

										subCategoryForm.push(formData);
									} else {
										for (const subC of subCatResponse) {
											const mappedData = CorpCatalogSubCategoryFormModel.mapFromViewModel(subC);

											let formData = this.fb.group<CorpCatalogSubCategoryForm>(new CorpCatalogSubCategoryForm());

											formData.patchValue(mappedData);

											subCategoryForm.push(formData);
										}
									}

									this.rowsData.push(formData);

									this.formService.setInitialFormValue(this.formValues);
								},
								error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
							});
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private deleteCategory() {
		if (this.deletedItems.length > 0) {
			this.corpCatalogMasterWrapperService
				.deleteCategories(this.deletedItems)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	private deleteSubCategory() {
		if (this.deletedSubCategories.length > 0) {
			this.corpCatalogMasterWrapperService
				.deleteSubCategories(this.deletedSubCategories)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	private saveCategory() {
		const payload: CorpCatalogCategoryPayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogCategoryFormModel) => {
			row.module = this.module;

			payload.push(CorpCatalogCategoryPayload.mapFromFormModel(row as CorpCatalogCategoryFormModel));
		});

		payload.forEach(row => {
			row.sub_category_list = row.sub_category_list.filter(row => row.category_name || row.category_description);
		});

		this.deleteCategory();

		this.deleteSubCategory();

		this.corpCatalogMasterWrapperService
			.saveCategory(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadCategoryList())
			)
			.subscribe({
				next: response => {
					this.isSaved = true;

					this.catalogMasterStateService.goBactToList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	override ngOnDestroy() {
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
