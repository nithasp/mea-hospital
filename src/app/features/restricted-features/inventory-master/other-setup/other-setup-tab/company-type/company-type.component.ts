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
	InventoryMasterCompanyTypeForm,
	InventoryMasterCompanyTypeFormModel
} from "@shared/models/forms/inventory-master-company-type.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { InventoryMasterCompanyTypeViewModel } from "@shared/models/view/inventory-master-company-type.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterOtherSetupStateService } from "@shared/services/local-services/state/Inventory-master-other-setup-state.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterCompanyTypePayload } from "@shared/models/payload/inventory-master-company-type.payload";
import { MatDialog } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";

@Component({
	selector: "app-company-type",
	templateUrl: "./company-type.component.html",
	styleUrls: ["./company-type.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterOtherSetup" }]
})
export class CompanyTypeComponent extends BaseComponent implements OnInit, AfterViewInit {
	private formService;
	private unSub$: Subject<void> = new Subject<void>();
	private companyTypeList: InventoryMasterCompanyTypeViewModel[];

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

				(!isFormValid) ? this.utilityService.scrollToError() : this.saveCompanyType();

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
			this.loadCompanyTypeList();
		}, TABLE_LOAD_DELAY);
	}

	public showActiveItemToggle() {
		if (this.showActiveItems.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadCompanyTypeList();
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
							id: "company_type_id",
							displayValue$: this.translocoService.selectTranslate("company_type_id", {}, "inventoryMasterOtherSetup"),
							value: "company_type_id"
						},
						{
							id: "company_type_name",
							displayValue$: this.translocoService.selectTranslate(
								"company_type_name",
								{},
								"inventoryMasterOtherSetup"
							),
							value: "company_type_name"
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
		this.loadCompanyTypeList();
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
				columnLabel: this.translocoService.selectTranslate("company_type_id", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["company_type_id"],
				fieldId: "company_type_id",
				class: "align-top",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("company_type_name", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["company_type_name"],
				fieldId: "company_type_name",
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
		this.loadCompanyTypeList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadCompanyTypeList();
	}

  public hasChanges() {
		return this.formService.justCompareValues(this.formValues);
	}

  public saveChanges() {
    const isFormValid = this.form.valid;

    !isFormValid ? this.utilityService.scrollToError() : this.saveCompanyType();
	}

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group<InventoryMasterCompanyTypeForm>(new InventoryMasterCompanyTypeForm()));
	}

  public removeRow(index: number, companyTypeId: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.actionCallBack(index, companyTypeId),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (companyTypeId) {
						this.loadCompanyTypeList();
					}
				}
			});
	}

	private actionCallBack(index: number, companyTypeId: number) {
		if (companyTypeId) {
			return this.otherSetupWrapperService.deleteCompanyType(companyTypeId);
		} else {
			this.rowsData.removeAt(index);
			return of({});
		}
	}

  public loadCompanyTypeList() {
		this.isLoading = true;

		this.otherSetupWrapperService
			.getCompanyTypeList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.companyTypeList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.otherSetupStateService.setUpdatedAtInfo({
						at: this.companyTypeList[0]?.updated_at ?? "",
						by: this.companyTypeList[0]?.updated_by_name ?? "N/A"
					});

					this.form = this.fb.group({ item: this.fb.array([]) });

					this.companyTypeList?.forEach((row: InventoryMasterCompanyTypeViewModel) => {
						const mappedData = InventoryMasterCompanyTypeFormModel.mapFromViewModel(row);

						let formData = this.fb.group<InventoryMasterCompanyTypeForm>(new InventoryMasterCompanyTypeForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					if (this.pageConfig.search_text) {
						if (this.companyTypeList.length == 0) return;
					}
					if (this.companyTypeList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public saveCompanyType() {
		if (this.formService.compareValues(this.formValues)) {
			return;
		}

		const payload: InventoryMasterCompanyTypePayload[] = [];

		this.formValues?.forEach((row: InventoryMasterCompanyTypeFormModel) => {
			payload.push(InventoryMasterCompanyTypePayload.mapFromFormModel(row as InventoryMasterCompanyTypeFormModel));
		});


		this.otherSetupWrapperService
			.saveCompanyTypes(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadCompanyTypeList())
			)
			.subscribe({
				next: response => {
          this.isSaved = true;
					const successMessage = this.translocoService.translate(
						"company_type_updated_successfully",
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
			headerTitle: this.translocoService.selectTranslate("company_type", {}, "inventoryMasterOtherSetup"),
			items: [
				{
					label: this.translocoService.selectTranslate("other_setup", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}`
				},
        {
					label: this.translocoService.selectTranslate("company_type", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterOtherSetup}/company-type`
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
