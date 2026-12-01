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
	CorpCatalogNutritionValueForm,
	CorpCatalogNutritionValueFormModel
} from "@shared/models/forms/corp-catalog-nutrition-meal.form";
import { CorpCatalogNutritionValuePayload } from "@shared/models/payload/corp-catalog-nutrition-meal-payload";
import { CorpCatalogNutritionValueModelView } from "@shared/models/view/corp-catalog-neutrition-meal.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { IFilterConfig, IFilterGroupSelectSearchConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";

@Component({
	selector: "app-nutrition-value",
	templateUrl: "./nutrition-value.component.html",
	styleUrls: ["./nutrition-value.component.scss"]
})
export class NutritionValueComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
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
	public columns: any[] = [];
	private nutritionItemList: CorpCatalogNutritionValueModelView[];

	public form: FormGroup = this.fb.group({ nutrition_value: this.fb.array([]) });

	private formService;
	public filterConfig: Array<IFilterConfig> = [];
	public resetBtnFilter = { value: false };
	public showActiveItems = new FormControl<boolean>(false);
	public isFilterEmpty: boolean = true;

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

				if (isFormValid) this.saveNutritionValue();
			}
		});
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
			this.loadNutritionItems();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadNutritionItems();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadNutritionItems();
	}

  public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadNutritionItems();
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
      this.isFilterEmpty = true;
			this.pageConfig.is_active = 1;
		} else {
      this.isFilterEmpty = false;
			delete this.pageConfig.is_active;
		}
		this.loadNutritionItems();
	}

	public addRow() {
		this.form.markAllAsTouched();

		let formData = this.fb.group<CorpCatalogNutritionValueForm>(new CorpCatalogNutritionValueForm());

		this.rowsData.push(formData);
	}

	public removeRow(index: number, nutritionvalueID: number) {
		this.rowsData.removeAt(index);
		if (nutritionvalueID) this.deletedItems.push(nutritionvalueID);
	}

	get rowsData(): FormArray {
		return this.form.get("nutrition_value") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("nutrition_value_name", {}, "corpCatalogMaster"),
				valueFieldPath: ["nutrition_value_name"],
				fieldId: "nutrition_value_name",
				class: "align-top",
				width: "80%"
			},
			{
				columnLabel: this.translocoService.selectTranslate(" Status", {}, "corpCatalogMaster"),
				valueFieldPath: ["value_status"],
				fieldId: "value_status",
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
							id: "nutrition_value_name",
							displayValue$: this.translocoService.selectTranslate("nutrition_value_name", {}, "corpCatalogMaster"),
							value: "nutrition_value_name"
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

	public loadNutritionItems() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getNutritionValue(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.nutritionItemList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ nutrition_value: this.fb.array([]) });

					this.nutritionItemList.forEach((row: CorpCatalogNutritionValueModelView) => {
						const mappedData = CorpCatalogNutritionValueFormModel.mapFromViewModel(row);

						let formData = this.fb.group<CorpCatalogNutritionValueForm>(new CorpCatalogNutritionValueForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					if (this.nutritionItemList.length == 0 && this.isFilterEmpty) this.addRow();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private saveNutritionValue() {
		const payload: CorpCatalogNutritionValuePayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogNutritionValueFormModel) => {
			payload.push(CorpCatalogNutritionValuePayload.mapFromFormModel(row as CorpCatalogNutritionValueFormModel));
		});

		if (this.deletedItems.length > 0) {
			this.deletedItems.forEach((nutritionValueId: number) => {
				this.corpCatalogMasterWrapperService
					.deleteNutritionValue(nutritionValueId)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}

		this.corpCatalogMasterWrapperService
			.saveNutritionValue(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadNutritionItems())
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
