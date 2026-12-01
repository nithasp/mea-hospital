import { finalize, of, Subject, takeUntil } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions";
import {
	InventoryMasterbusinessCategoryForm,
	InventoryMasterBusinessCategoryFormModel,
} from "@shared/models/forms/inventory-master-business-category";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { InventoryMasterBusinessCategoryViewModel } from "@shared/models/view/inventory-master-business-category.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterOtherSetupStateService } from "@shared/services/local-services/state/Inventory-master-other-setup-state.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterBusinessCategoryPayload } from "@shared/models/payload/inventory-master-business-category.payload";
import { MatDialog } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-business-category",
	templateUrl: "./business-category.component.html",
	styleUrls: ["./business-category.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterOtherSetup" }]
})
export class BusinessCategoryComponent extends BaseComponent implements OnInit, AfterViewInit {
	private formService;
	private unSub$: Subject<void> = new Subject<void>();
	private businessCategoryList: InventoryMasterBusinessCategoryViewModel[];

	public isLoading: boolean = false;
  public isSaved: boolean = false;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public pagefilterConfig: any = {
		search_in: "",
		search_text: ""
	};
	public resetBtnFilter = { value: false };
	public isFilterEmpty: boolean = true;
	public filterConfig: Array<IFilterConfig> = [];
	public showActiveItems = new FormControl<boolean>(false);
	public form: FormGroup = this.fb.group({ item: this.fb.array([]) });
	public columns: any[] = [];
	public totalItems: number = 0;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private otherSetupStateService: InventoryMasterOtherSetupStateService,
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private cdr: ChangeDetectorRef,
    private matDialog: MatDialog,
    private breadcrumbV2: BreadcrumbV2Helper,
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

				(!isFormValid) ? this.utilityService.scrollToError() : this.saveBusinessCategories();

			}
		});
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	get rowsData(): FormArray {
		return this.form.get("item") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	ngAfterViewInit() {
		setTimeout(() => {
      this.setBreadcrumbV2();
			this.setTableConfig();
			this.setFilterConfig();
			this.loadBusinessCategoryLit();
		}, TABLE_LOAD_DELAY);
	}

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadBusinessCategoryLit();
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
							id: "business_Category_id",
							displayValue$: this.translocoService.selectTranslate(
								"business_Category_id",
								{},
								"inventoryMasterOtherSetup"
							),
							value: "business_Category_id"
						},
						{
							id: "business_category_name",
							displayValue$: this.translocoService.selectTranslate(
								"business_category_name",
								{},
								"inventoryMasterOtherSetup"
							),
							value: "business_category_name"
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
		this.loadBusinessCategoryLit();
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
		};
		this.pageConfig = defaultKeys;
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("business_category_id", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["business_category_id"],
				fieldId: "business_category_id",
				class: "align-top",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("business_category_name", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["business_category_name"],
				fieldId: "business_category_name",
				class: "align-top"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				class: "align-top",
				width: "6rem"
			}
		];
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadBusinessCategoryLit();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadBusinessCategoryLit();
	}

  public hasChanges() {
		return this.formService.justCompareValues(this.formValues);
	}

  public saveChanges() {
    const isFormValid = this.form.valid;

    !isFormValid ? this.utilityService.scrollToError() : this.saveBusinessCategories();
	}

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group<InventoryMasterbusinessCategoryForm>(new InventoryMasterbusinessCategoryForm()));
	}

  public removeRow(index: number, businessCategoryId: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.actionCallBack(index, businessCategoryId),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (businessCategoryId) {
						this.loadBusinessCategoryLit();
					}
				}
			});
	}

	private actionCallBack(index: number, businessCategoryId: number) {
		if (businessCategoryId) {
			return this.otherSetupWrapperService.deleteBusinessCategory(businessCategoryId);
		} else {
			this.rowsData.removeAt(index);
			return of({});
		}
	}

  public loadBusinessCategoryLit() {
		this.isLoading = true;

		this.otherSetupWrapperService
			.getBusinessCategoryList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.businessCategoryList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.otherSetupStateService.setUpdatedAtInfo({
						at: this.businessCategoryList[0]?.updated_at ?? "",
						by: this.businessCategoryList[0]?.updated_by_name ?? "N/A"
					});

					this.form = this.fb.group({ item: this.fb.array([]) });

					this.businessCategoryList?.forEach((row: InventoryMasterBusinessCategoryViewModel) => {
						const mappedData = InventoryMasterBusinessCategoryFormModel.mapFromViewModel(row);

						let formData = this.fb.group<InventoryMasterbusinessCategoryForm>(new InventoryMasterbusinessCategoryForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					if (this.pageConfig.search_text) {
						if (this.businessCategoryList.length == 0) return;
					}
					if (this.businessCategoryList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public saveBusinessCategories() {
		if (this.formService.compareValues(this.formValues)) {
			return;
		}

		const payload: InventoryMasterBusinessCategoryPayload[] = [];

		this.formValues?.forEach((row: InventoryMasterBusinessCategoryFormModel) => {
			payload.push(InventoryMasterBusinessCategoryPayload.mapFromFormModel(row as InventoryMasterBusinessCategoryFormModel));
		});

		this.otherSetupWrapperService
			.saveBusinessCategories(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadBusinessCategoryLit())
			)
			.subscribe({
				next: response => {
          this.isSaved = true;
					const successMessage = this.translocoService.translate(
						"business_category_updated_successfully",
						{},
						"inventoryMasterOtherSetup"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("business_category", {}, "inventoryMasterOtherSetup"),
			items: [
				{
					label: this.translocoService.selectTranslate("other_setup", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}`
				},
        {
					label: this.translocoService.selectTranslate("business_category", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterOtherSetup}/business-category`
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
