import { finalize, Subject, takeUntil } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import {
	CorpCatalogDrugTypeForm,
	CorpCatalogDrugTypeFormModel
} from "@shared/models/forms/corp-catalog-drug-type.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { CorpCatalogDrugTypePayload } from "@shared/models/payload/corp-catalog-drug-type-payload";
import { CorpCatalogDrugTypeViewModel } from "@shared/models/view/corp-catalog-drug-type.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";

@Component({
	selector: "app-drug-type",
	templateUrl: "./drug-type.component.html",
	styleUrls: ["./drug-type.component.scss"]
})
export class DrugTypeComponent extends BaseComponent implements OnInit, AfterViewInit {
	private unSub$: Subject<void> = new Subject<void>();
	private formService;
	public isLoading: boolean = false;
	public columns: any[] = [];
	public totalItems: number = 0;
	private deletedItems: number[] = [];
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		module: ""
	};
	private drugTypeList: CorpCatalogDrugTypeFormModel[];
	private saveProgress: "notStarted" | "started" | "saved" = "notStarted";
	public form: FormGroup = this.fb.group({ drugType: this.fb.array([]) });
	public showActiveItems = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };
	public isFilterEmpty: boolean = true;
	public filterConfig: Array<IFilterConfig> = [];

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private route: ActivatedRoute,
		private corpCatalogMasterWrapperService: CorpCatalogMasterWrapperService,
		private catalogMasterStateService: CatalogMasterStateService,
		private fb: FormBuilder,
		private router: Router
	) {
		super();
		this.catalogMasterStateService.resetState();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.catalogMasterStateService._isValidationTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				this.form.markAllAsTouched();

				const isFormValid = this.form.valid;
				this.catalogMasterStateService.setFormValid(isFormValid);
			}
		});

		this.catalogMasterStateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				const isFormValid = this.form.valid;
				if (isFormValid) this.saveDrugType();
			}
		});
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
			this.loadDrugTypeList();
		}, TABLE_LOAD_DELAY);
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadDrugTypeList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadDrugTypeList();
	}

	get rowsData(): FormArray {
		return this.form.get("drugType") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("drug_name", {}, "corpCatalogMaster"),
				valueFieldPath: ["drug_name"],
				fieldId: "drug_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("drug_description", {}, "corpCatalogMaster"),
				valueFieldPath: ["drug_description"],
				fieldId: "drug_description"
			},
			{
				columnLabel: "",
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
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
							id: "drug_name",
							displayValue$: this.translocoService.selectTranslate("drug_name", {}, "corpCatalogMaster"),
							value: "drug_name"
						}
						// {
						// 	id: "drug_description",
						// 	displayValue$: this.translocoService.selectTranslate("drug_description", {}, "corpCatalogMaster"),
						// 	value: "drug_description"
						// }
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
		this.loadDrugTypeList();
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
		this.loadDrugTypeList();
	}

	public loadDrugTypeList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getDrugItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.drugTypeList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ drugType: this.fb.array([]) });

					this.drugTypeList?.forEach((row: CorpCatalogDrugTypeViewModel) => {
						const mappedData = CorpCatalogDrugTypeFormModel.mapFromViewModel(row);
						let formData = this.fb.group<CorpCatalogDrugTypeForm>(new CorpCatalogDrugTypeForm());
						formData.patchValue(mappedData);
						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);
					if (this.pageConfig.search_text) {
						if (this.drugTypeList.length == 0) return;
					}
					if (this.drugTypeList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
		if (!this.drugTypeList || !this.drugTypeList.length) this.addRow();
	}

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group<CorpCatalogDrugTypeForm>(new CorpCatalogDrugTypeForm()));
	}

	public removeRow(index: number, drugTypeId: number) {
		this.rowsData.removeAt(index);
		if (drugTypeId) this.deletedItems.push(drugTypeId);
	}

	get isSaved(): boolean {
		return this.saveProgress == "saved";
	}

	public saveDrugType() {
		if (this.saveProgress == "started") return;

		this.saveProgress = "started";

		const payload: CorpCatalogDrugTypePayload[] = [];

		this.formValues?.forEach((row: CorpCatalogDrugTypeFormModel) => {
			payload.push(CorpCatalogDrugTypePayload.mapFromFormModel(row as CorpCatalogDrugTypeFormModel));
		});

		if (this.deletedItems.length > 0) {
			this.deletedItems.forEach((drugItemId: number) => {
				this.corpCatalogMasterWrapperService
					.deleteDrugItem(drugItemId)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}

		this.corpCatalogMasterWrapperService
			.saveCatalogDrugItem(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadDrugTypeList())
			)
			.subscribe({
				next: response => {
					this.saveProgress = "saved";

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
