import { finalize, Subject, takeUntil } from "rxjs";

import { AfterViewInit, Component, Input, OnDestroy, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import {
	CorpCatalogIngredientItemForm,
	CorpCatalogIngredientItemFormModel,
	CorpCatalogNutritionValueForm,
	CorpCatalogNutritionValueFormModel
} from "@shared/models/forms/corp-catalog-nutrition-meal.form";
import { CorpCatalogIngredientItemPayload } from "@shared/models/payload/corp-catalog-nutrition-meal-payload";
import { CorpCatalogIngredientItemModelView } from "@shared/models/view/corp-catalog-neutrition-meal.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { FilterEnum } from "@shared/enums/filter.enum";

@Component({
	selector: "app-ingredient-items",
	templateUrl: "./ingredient-items.component.html",
	styleUrls: ["./ingredient-items.component.scss"]
})
export class IngredientItemsComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
	@Input() module: string;

	public isLoading: boolean = false;
	public isSaved: boolean = false;
  public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		module: ""
	};
	public totalItems: number = 0;

	private unSub$: Subject<void> = new Subject<void>();

	private deletedItems: number[] = [];
	private deletedNutritionValues: number[] = [];
	public columns: any[] = [];
	private ingredientItemsList: CorpCatalogIngredientItemModelView[];

	public nutritionValuesList: any[];

	public form: FormGroup = this.fb.group({ ingredient_item: this.fb.array([]) });

	private formService;
	public filterConfig: Array<IFilterConfig> = [];
	public isFilterEmpty: boolean = true;
	public resetBtnFilter = { value: false };
	public showActiveItems = new FormControl<boolean>(false);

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
		this.getNutritionValueList();

		this.route.queryParams.pipe(this.pickUntil()).subscribe(params => {
			this.module = params["module"];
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

				if (isFormValid) this.saveIngredientItem();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
			this.loadIngredientItemList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadIngredientItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadIngredientItemList();
	}

  public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadIngredientItemList();
	}

  private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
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
		this.loadIngredientItemList();
	}

	public addRow() {
		this.form.markAllAsTouched();

		let formData = this.fb.group<CorpCatalogIngredientItemForm>(new CorpCatalogIngredientItemForm());

		const nutritionValueForm = formData.get("nutrition_value_list") as FormArray;

		nutritionValueForm.push(this.fb.group<CorpCatalogNutritionValueForm>(new CorpCatalogNutritionValueForm()));

		this.rowsData.push(formData);
	}

	public removeRow(index: number, ingredientItemID: number) {
		this.rowsData.removeAt(index);

		console.log("ingredientItemID", ingredientItemID);

		if (ingredientItemID) this.deletedItems.push(ingredientItemID);
	}

	get rowsData(): FormArray {
		return this.form.get("ingredient_item") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addNutritionValue(index: number) {
		const nutritionvalueForm = this.rowsData.controls[index].get("nutrition_value_list") as FormArray;

		nutritionvalueForm.push(this.fb.group<CorpCatalogNutritionValueForm>(new CorpCatalogNutritionValueForm()));
	}

	public removeNutritionvalueRow(ingredientItemIndex: number, nutritionValueindex: number, nutritionValueID: number) {
		const nutritionValueForm = this.rowsData.controls[ingredientItemIndex].get("nutrition_value_list") as FormArray;

		nutritionValueForm.removeAt(nutritionValueindex);

		if (nutritionValueID) this.deletedNutritionValues.push(nutritionValueID);
	}

	public selectionChangedEvent(value: any, index: number, optionIndex: number) {
		const nutritionValueForm = this.rowsData.at(index).get("nutrition_value_list") as FormArray;

		nutritionValueForm.at(optionIndex).patchValue(value);

		this.rowsData.at(index).patchValue(nutritionValueForm);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Ingredient Item", {}, "corpCatalogMaster"),
				valueFieldPath: ["ingredient_item_name"],
				fieldId: "ingredient_item_name",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Nutrition Value ", {}, "corpCatalogMaster"),
				valueFieldPath: ["nutrition_value_name"],
				fieldId: "nutrition_value_name",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Value Status", {}, "corpCatalogMaster"),
				valueFieldPath: ["nutrition_value_is_active"],
				fieldId: "nutrition_value_is_active",
				class: "align-top",
				width: "6rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("intake_status", {}, "corpCatalogMaster"),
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
							id: "ingredientItemName",
							displayValue$: this.translocoService.selectTranslate("ingredient_name", {}, "corpCatalogMaster"),
							value: "ingredientItemName"
						},
						{
							id: "nutritionValueName",
							displayValue$: this.translocoService.selectTranslate("nutrition_value_name", {}, "corpCatalogMaster"),
							value: "nutritionValueName"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public loadIngredientItemList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getIngredientItem(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.ingredientItemsList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ ingredient_item: this.fb.array([]) });

					this.ingredientItemsList.forEach((row: CorpCatalogIngredientItemModelView) => {
						const tempNutritionList: any[] = row.nutrition_value_list;

						row.nutrition_value_list = [];
						const mappedData = CorpCatalogIngredientItemFormModel.mapFromViewModel(row);

						let formData = this.fb.group<CorpCatalogIngredientItemForm>(new CorpCatalogIngredientItemForm());

						formData.patchValue(mappedData);

						const nutritionValueForm = formData.get("nutrition_value_list") as FormArray;

						if (this.nutritionValuesList.length == 0) {
							let formData = this.fb.group<CorpCatalogNutritionValueForm>(new CorpCatalogNutritionValueForm());

							nutritionValueForm.push(formData);
						} else {
							for (const option of tempNutritionList) {
								option.nutrition_value.is_active = option.is_active;

								for (const nutritionValue of this.nutritionValuesList) {
									if (option.nutrition_value.nutrition_value_name == nutritionValue.nutrition_value_name) {
										const mappedData = CorpCatalogNutritionValueFormModel.mapFromViewModel(option.nutrition_value);

										let formData = this.fb.group<CorpCatalogNutritionValueForm>(new CorpCatalogNutritionValueForm());

										formData.patchValue(mappedData);

										nutritionValueForm.push(formData);
									}
								}
							}
						}

						this.rowsData.push(formData);

						this.formService.setInitialFormValue(this.formValues);
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private deleteIngredientItem() {
		if (this.deletedItems.length > 0) {
			console.log("deletedItems", this.deletedItems);

			this.deletedItems.forEach((item: number) => {
				this.corpCatalogMasterWrapperService
					.deleteIngredientItem(item)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}
	}

	private saveIngredientItem() {
		const payload: CorpCatalogIngredientItemPayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogIngredientItemFormModel) => {
			payload.push(CorpCatalogIngredientItemPayload.mapFromFormModel(row as CorpCatalogIngredientItemFormModel));
		});

		this.deleteIngredientItem();

		if (this.deletedNutritionValues.length > 0) {
			payload.forEach((row: CorpCatalogIngredientItemPayload) => {
				row.nutrition_value_list = row.nutrition_value_list.filter(
					(nutritionValue: { nutrition_value_id: number; is_active: number }) =>
						!this.deletedNutritionValues.includes(nutritionValue.nutrition_value_id)
				);
			});
		}

		this.corpCatalogMasterWrapperService
			.saveIngredientItem(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadIngredientItemList())
			)
			.subscribe({
				next: response => {
					this.isSaved = true;

					this.catalogMasterStateService.goBactToList();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private getNutritionValueList() {
		this.corpCatalogMasterWrapperService
			.getNutritionValue({
				page_no: 1,
				page_size: DEFAULT_PAGE_SIZE,
				is_active: 1
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.nutritionValuesList = response.content ?? [];
				},
				error: err => {
					if (!this.catalogMasterStateService.isRouteChangeable) this.loadIngredientItemList();
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	override ngOnDestroy() {
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
