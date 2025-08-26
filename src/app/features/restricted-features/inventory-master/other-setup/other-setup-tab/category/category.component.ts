import { debounceTime, finalize, of, Subject, takeUntil } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import {
	InventoryMasterCategoryForm,
	InventoryMasterCategoryFormModel,
	InventoryMasterSubCategoryForm,
	InventoryMasterSubCategoryFormModel
} from "@shared/models/forms/inventory-master-category.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterOtherSetupStateService } from "@shared/services/local-services/state/Inventory-master-other-setup-state.service";
import { InventoryMasterCategoryViewModel } from "@shared/models/view/inventory-master-category.view";
import { InventoryMasterCategoryPayload } from "@shared/models/payload/inventory-master-category.payload";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MatDialog } from "@angular/material/dialog";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

@Component({
	selector: "app-category",
	templateUrl: "./category.component.html",
	styleUrls: ["./category.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterOtherSetup" }]
})
export class CategoryComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		module: "inventory",
		type: "Inventory Category"
	};

	public pagefilterConfig: any = {
		search_in: "",
		search_text: ""
	};
	public totalItems: number = 0;
	private unSub$: Subject<void> = new Subject<void>();
	public columns: any[] = [];
	private categoryList: InventoryMasterCategoryViewModel[];
	public form: FormGroup = this.fb.group({ category_list: this.fb.array([]) });
	private formService;
	public showActiveItems = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };
	public isFilterEmpty: boolean = true;
	public filterConfig: Array<IFilterConfig> = [];
	public inventoryTypeOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			displayValue$: this.translocoService.selectTranslate("medicine", {}, "inventoryMasterOtherSetup"),
			data: "pharmacy",
			value: "pharmacy"
		},
		{
			id: 2,
			displayValue$: this.translocoService.selectTranslate("supply", {}, "inventoryMasterOtherSetup"),
			data: "supply",
			value: "supply"
		},
		{
			id: 3,
			displayValue$: this.translocoService.selectTranslate("others", {}, "inventoryMasterOtherSetup"),
			data: "others",
			value: "others"
		}
	];
	public selectedCategoryModule: string;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private otherSetupStateService: InventoryMasterOtherSetupStateService,
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private matDialog: MatDialog,
		private breadcrumbV2: BreadcrumbV2Helper,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
		this.otherSetupStateService.resetState();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.otherSetupStateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				this.form.markAllAsTouched();

				const isFormValid = this.form.valid;

				!isFormValid ? this.utilityService.scrollToError() : this.saveCategory();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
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

		let formData = this.fb.group<InventoryMasterCategoryForm>(new InventoryMasterCategoryForm());

		const subCategoryForm = formData.get("sub_category_list") as FormArray;

		subCategoryForm.push(this.fb.group<InventoryMasterSubCategoryForm>(new InventoryMasterSubCategoryForm()));

		this.rowsData.push(formData);
	}

	get rowsData(): FormArray {
		return this.form.get("category_list") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addSubCategory(index: number) {
		const subCategoryForm = this.rowsData.controls[index].get("sub_category_list") as FormArray;

		subCategoryForm.push(this.fb.group<InventoryMasterSubCategoryForm>(new InventoryMasterSubCategoryForm()));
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
				columnLabel: this.translocoService.selectTranslate("category", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["category_name"],
				fieldId: "category_name",
				class: "align-top"
			},
			{
				columnLabel: this.translocoService.selectTranslate("sub_category", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["sub_category_list"],
				fieldId: "sub_category_list",
				class: "align-top"
			},
			{
				columnLabel: this.translocoService.selectTranslate("description", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["category_description"],
				fieldId: "category_description",
				class: "align-top"
			},
			{
				columnLabel: this.translocoService.selectTranslate("sub_category_status", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["sub_category_is_active"],
				fieldId: "sub_category_is_active",
				class: "align-top",
				width: "6rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("category_status", {}, "inventoryMasterOtherSetup"),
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
							displayValue$: this.translocoService.selectTranslate("category", {}, "inventoryMasterOtherSetup"),
							value: "category_name"
						},
						{
							id: "sub_category",
							displayValue$: this.translocoService.selectTranslate("sub_category", {}, "inventoryMasterOtherSetup"),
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
			module: this.pageConfig.module,
			type: this.pageConfig.type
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
		return this.formService.justCompareValues(this.formValues);
	}

	public saveChanges() {
		const isFormValid = this.form.valid;

		!isFormValid ? this.utilityService.scrollToError() : this.saveCategory();
	}

	public onCategoryModuleChanges(data?: AutoCompleteOption<any>): void {
		this.selectedCategoryModule = data?.value?.toString() ?? "";
		this.selectedCategoryModule ? this.loadCategoryList() : "";
	}

	public removeRow(index: number, categoryId: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.actionCallBack(index, categoryId),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (categoryId) {
						this.loadCategoryList();
					}
				}
			});
	}

	private actionCallBack(index: number, categoryId: number) {
		if (categoryId) {
			return this.otherSetupWrapperService.deleteCategories([categoryId]);
		} else {
			this.rowsData.removeAt(index);
			return of({});
		}
	}

	public removeSubCategoryRow(categoryIndex: number, subCategoryIndex: number, subCategoryID: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.subCategoryActionCallBack(categoryIndex, subCategoryIndex, subCategoryID),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (subCategoryID) {
						this.loadCategoryList();
					}
				}
			});
	}

	private subCategoryActionCallBack(categoryIndex: number, subCategoryIndex: number, subCategoryID: number) {
		if (subCategoryID) {
			return this.otherSetupWrapperService.deleteSubCategories([subCategoryID]);
		} else {
			const subCategoryForm = this.rowsData.controls[categoryIndex].get("sub_category_list") as FormArray;
			subCategoryForm.removeAt(subCategoryIndex);

			return of({});
		}
	}

	public loadCategoryList() {
		this.isLoading = true;

		this.selectedCategoryModule === "others"
			? (this.pageConfig.type = "Inventory Category")
			: delete this.pageConfig.type;
		this.pageConfig.module = this.selectedCategoryModule === "others" ? "inventory" : this.selectedCategoryModule;

		this.sharedWrapperService
			.getCategoriesList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.categoryList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.otherSetupStateService.setUpdatedAtInfo({
						at: this.categoryList[0]?.updated_at ?? "",
						by: this.categoryList[0]?.updated_by_name ?? "N/A"
					});

					this.form = this.fb.group({ category_list: this.fb.array([]) });

					this.categoryList.forEach((row: InventoryMasterCategoryViewModel, index: number) => {
						let formData = this.fb.group<InventoryMasterCategoryForm>(new InventoryMasterCategoryForm());

						this.rowsData.push(formData);

						this.sharedWrapperService
							.getSubCategoriesList({ parent_id: Number(row.id) })
							.pipe(this.pickFirstOrUntil())
							.subscribe({
								next: subCatResponse => {
									row.sub_category_list = subCatResponse.content ?? [];

									const mappedData = InventoryMasterCategoryFormModel.mapFromViewModel(row);

									formData.patchValue(mappedData);

									const subCategoryForm = formData.get("sub_category_list") as FormArray;

									if (subCatResponse.content.length == 0) {
										let formData = this.fb.group<InventoryMasterSubCategoryForm>(new InventoryMasterSubCategoryForm());

										subCategoryForm.push(formData);
									} else {
										for (const subC of subCatResponse.content) {
											const mappedData = InventoryMasterSubCategoryFormModel.mapFromViewModel(subC);

											let formData = this.fb.group<InventoryMasterSubCategoryForm>(
												new InventoryMasterSubCategoryForm()
											);

											formData.patchValue(mappedData);

											subCategoryForm.push(formData);
										}
									}

									this.rowsData.at(index).patchValue(formData);

									this.formService.setInitialFormValue(this.formValues);
								},
								error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
							});
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private saveCategory() {
		const payload: InventoryMasterCategoryPayload[] = [];

		if (this.formService.compareValues(this.formValues)) {
			return;
		}

		this.formValues?.forEach((row: InventoryMasterCategoryFormModel) => {
			this.selectedCategoryModule === "others" ? (row.type = "Inventory Category") : "";
			row.module = this.selectedCategoryModule === "others" ? "inventory" : this.selectedCategoryModule;
			payload.push(InventoryMasterCategoryPayload.mapFromFormModel(row as InventoryMasterCategoryFormModel));
		});

		payload.forEach(row => {
			row.sub_category_list = row.sub_category_list.filter(row => row.category_name || row.category_description);
		});

		this.otherSetupWrapperService
			.saveCategories(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadCategoryList())
			)
			.subscribe({
				next: response => {
					this.isSaved = true;
					const successMessage = this.translocoService.translate(
						"category_updated_successfully",
						{},
						"inventoryMasterOtherSetup"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("category", {}, "inventoryMasterOtherSetup"),
			items: [
				{
					label: this.translocoService.selectTranslate("other_setup", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}`
				},
				{
					label: this.translocoService.selectTranslate("category", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterOtherSetup}/category`
				}
			]
		});
	}

	override ngOnDestroy() {
		this.otherSetupStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
