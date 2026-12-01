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
	InventoryMasterPurchaseTypeForm,
	InventoryMasterPurchaseTypeFormModel
} from "@shared/models/forms/inventory-master-purchase-type.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterOtherSetupStateService } from "@shared/services/local-services/state/Inventory-master-other-setup-state.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterPurchaseTypePayload } from "@shared/models/payload/inventory-master-purchase-type.payload";
import { MatDialog } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { InventoryMasterPurchaseTypeViewModel } from "@shared/models/view/inventory-master-purchase-type.view";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
@Component({
  selector: 'app-purchase-type',
  templateUrl: './purchase-type.component.html',
  styleUrls: ['./purchase-type.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterOtherSetup" }]
})
export class PurchaseTypeComponent extends BaseComponent implements OnInit, AfterViewInit {
	private formService;
	private unSub$: Subject<void> = new Subject<void>();
	private purchaseTypeList: InventoryMasterPurchaseTypeViewModel[];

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

				(!isFormValid) ? this.utilityService.scrollToError() : this.savePurchaseTypes();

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
			this.loadPurchaseTypeList();
		}, TABLE_LOAD_DELAY);
	}

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadPurchaseTypeList();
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
							id: "purchase_type_id",
							displayValue$: this.translocoService.selectTranslate("purchase_type_id", {}, "inventoryMasterOtherSetup"),
							value: "purchase_type_id"
						},
						{
							id: "purchase_type_name",
							displayValue$: this.translocoService.selectTranslate(
								"purchase_type_name",
								{},
								"inventoryMasterOtherSetup"
							),
							value: "purchase_type_name"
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
		this.loadPurchaseTypeList();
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
				columnLabel: this.translocoService.selectTranslate("purchase_type_id", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["purchase_type_id"],
				fieldId: "purchase_type_id",
				class: "align-top",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("purchase_type_name", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["purchase_type_name"],
				fieldId: "purchase_type_name",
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
		this.loadPurchaseTypeList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPurchaseTypeList();
	}

  public hasChanges() {
		return this.formService.justCompareValues(this.formValues);
	}

  public saveChanges() {
    const isFormValid = this.form.valid;

    !isFormValid ? this.utilityService.scrollToError() : this.savePurchaseTypes();
	}

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group<InventoryMasterPurchaseTypeForm>(new InventoryMasterPurchaseTypeForm()));
	}

  public removeRow(index: number, purchaseTypeId: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.actionCallBack(index, purchaseTypeId),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (purchaseTypeId) {
						this.loadPurchaseTypeList();
					}
				}
			});
	}

	private actionCallBack(index: number, purchaseTypeId: number) {
		if (purchaseTypeId) {
			return this.otherSetupWrapperService.deletePurchaseType(purchaseTypeId);
		} else {
			this.rowsData.removeAt(index);
			return of({});
		}
	}

  public loadPurchaseTypeList() {
		this.isLoading = true;

		this.otherSetupWrapperService
			.getPurchaseTypeList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.purchaseTypeList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.otherSetupStateService.setUpdatedAtInfo({
						at: this.purchaseTypeList[0]?.updated_at ?? "",
						by: this.purchaseTypeList[0]?.updated_by_name ?? "N/A"
					});

					this.form = this.fb.group({ item: this.fb.array([]) });

					this.purchaseTypeList?.forEach((row: InventoryMasterPurchaseTypeViewModel) => {
						const mappedData = InventoryMasterPurchaseTypeFormModel.mapFromViewModel(row);

						let formData = this.fb.group<InventoryMasterPurchaseTypeForm>(new InventoryMasterPurchaseTypeForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					if (this.pageConfig.search_text) {
						if (this.purchaseTypeList.length == 0) return;
					}
					if (this.purchaseTypeList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public savePurchaseTypes() {
		if (this.formService.compareValues(this.formValues)) {
			return;
		}

		const payload: InventoryMasterPurchaseTypePayload[] = [];

		this.formValues?.forEach((row: InventoryMasterPurchaseTypeFormModel) => {
			payload.push(InventoryMasterPurchaseTypePayload.mapFromFormModel(row as InventoryMasterPurchaseTypeFormModel));
		});


		this.otherSetupWrapperService
			.savePurchaseTypes(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadPurchaseTypeList())
			)
			.subscribe({
				next: response => {
          this.isSaved = true;
					const successMessage = this.translocoService.translate(
						"purchase_type_updated_successfully",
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
			headerTitle: this.translocoService.selectTranslate("purchase_type", {}, "inventoryMasterOtherSetup"),
			items: [
				{
					label: this.translocoService.selectTranslate("other_setup", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}`
				},
        {
					label: this.translocoService.selectTranslate("purchase_type", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterOtherSetup}/purchase-type`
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
