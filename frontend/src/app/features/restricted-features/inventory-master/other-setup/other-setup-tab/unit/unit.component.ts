import { debounceTime, EMPTY, finalize, of, Subject, takeUntil } from "rxjs";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterOtherSetupStateService } from "@shared/services/local-services/state/Inventory-master-other-setup-state.service";
import { InventoryMasterUnitViewModel } from "@shared/models/view/inventory-master-unit.view";
import { InventoryMasterUnitForm, InventoryMasterUnitFormModel } from "@shared/models/forms/inventory-master-unit.form";
import { InventoryMasterUnitPayload } from "@shared/models/payload/inventory-master-unit.payload";
import { MatDialog } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Component({
	selector: "app-unit",
	templateUrl: "./unit.component.html",
	styleUrls: ["./unit.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterOtherSetup" }]
})
export class UnitComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		module: "inventory",
		type: "dispense-unit"
	};
	public totalItems: number = 0;

	private unSub$: Subject<void> = new Subject<void>();

	public columns: any[] = [];
	private unitList: InventoryMasterUnitViewModel[];

	public form: FormGroup = this.fb.group({ unit: this.fb.array([]) });
	private formService;
	public showActiveItems = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };
	public isFilterEmpty: boolean = true;
	public filterConfig: Array<IFilterConfig> = [];
	public unitType: string;
	public trimmedUnitType: string;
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
	public selectedDispensingUnitModule: string;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private otherSetupStateService: InventoryMasterOtherSetupStateService,
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private router: Router,
		private matDialog: MatDialog,
		private breadcrumbV2: BreadcrumbV2Helper,
    private sharedWrapperService: SharedWrapperService,
	) {
		super();
		this.otherSetupStateService.resetState();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.unitType = this.router.url.split("/").pop() ?? "";
		this.trimmedUnitType = this.unitType.split("-")[0] ?? "";

		this.otherSetupStateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				this.form.markAllAsTouched();

				const isFormValid = this.form.valid;

				!isFormValid ? this.utilityService.scrollToError() : this.saveUnit();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.loadUnitList();
			this.setFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadUnitList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadUnitList();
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
							id: "unit_english",
							displayValue$: this.translocoService.selectTranslate(
								`${this.trimmedUnitType}_unit_name`,
								{},
								"inventoryMasterOtherSetup"
							),
							value: "unit_english"
						},
						{
							id: "unit_local",
							displayValue$: this.translocoService.selectTranslate(
								`${this.trimmedUnitType}_unit_name_th`,
								{},
								"inventoryMasterOtherSetup"
							),
							value: "unit_local"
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
		this.loadUnitList();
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
		this.loadUnitList();
	}

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group<InventoryMasterUnitForm>(new InventoryMasterUnitForm()));
	}

	public removeRow(index: number, unitId: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.actionCallBack(index, unitId),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (unitId) {
						this.loadUnitList();
					}
				}
			});
	}

	private actionCallBack(index: number, unitId: number) {
		if (unitId) {
			return this.otherSetupWrapperService.deleteUnit(unitId);
		} else {
			this.rowsData.removeAt(index);
			return of({});
		}
	}

	get rowsData(): FormArray {
		return this.form?.get("unit") as FormArray;
	}

	get formValues() {
		return this.rowsData?.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate(
					`${this.trimmedUnitType}_unit_name`,
					{},
					"inventoryMasterOtherSetup"
				),
				valueFieldPath: ["unit_english"],
				fieldId: "unit_english"
			},
			{
				columnLabel: this.translocoService.selectTranslate(
					`${this.trimmedUnitType}_unit_name_th`,
					{},
					"inventoryMasterOtherSetup"
				),
				valueFieldPath: ["unit_local"],
				fieldId: "unit_local"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "inventoryMasterOtherSetup"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				width: "6rem"
			}
		];
	}

	public hasChanges() {
		return this.formService.justCompareValues(this.formValues);
	}

	public saveChanges() {
		const isFormValid = this.form.valid;

		!isFormValid ? this.utilityService.scrollToError() : this.saveUnit();
	}

	public onDispensingUnitModuleChanges(data?: AutoCompleteOption<any>): void {
		this.selectedDispensingUnitModule = data?.value?.toString() ?? "";
		this.selectedDispensingUnitModule ? this.loadUnitList() : "";
	}

	public loadUnitList() {
		this.isLoading = true;

		if (this.unitType === "sku-unit") {
			this.pageConfig.type = this.unitType;
			this.pageConfig.module = "inventory";
		} else {
			this.pageConfig.type = this.selectedDispensingUnitModule === 'others' ? 'dispense-unit' : "dispensing";
			this.pageConfig.module = this.selectedDispensingUnitModule === 'others' ? 'inventory' : this.selectedDispensingUnitModule ;
		}

		this.sharedWrapperService
			.getUnitList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.unitList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.otherSetupStateService.setUpdatedAtInfo({
						at: this.unitList[0]?.updated_at ?? "",
						by: this.unitList[0]?.updated_by_name ?? "N/A"
					});

					this.form = this.fb.group({ unit: this.fb.array([]) });

					this.unitList?.forEach((row: InventoryMasterUnitViewModel) => {
						const mappedData = InventoryMasterUnitFormModel.mapFromViewModel(row);

						let formData = this.fb.group<InventoryMasterUnitForm>(new InventoryMasterUnitForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					if (this.pageConfig.search_text) {
						if (this.unitList.length == 0) return;
					}
					if (this.unitList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public saveUnit() {
		if (this.formService.compareValues(this.formValues)) {
			return;
		}

		const payload: InventoryMasterUnitPayload[] = [];

		this.formValues?.forEach((row: InventoryMasterUnitFormModel) => {
			if (this.unitType === "sku-unit") {
				row.type = this.unitType;
				row.module = "inventory";
			} else {
				row.type = this.selectedDispensingUnitModule === 'others' ? 'dispense-unit' : "dispensing";
				row.module = this.selectedDispensingUnitModule === 'others' ? 'inventory' : this.selectedDispensingUnitModule ;
			}
			payload.push(InventoryMasterUnitPayload.mapFromFormModel(row as InventoryMasterUnitFormModel));
		});

		this.otherSetupWrapperService
			.saveUnits(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadUnitList())
			)
			.subscribe({
				next: response => {
					this.isSaved = true;
					const successMessage = this.translocoService.translate(
						this.unitType === "sku-unit" ? "sku_unit_updated_successfully" : "dispensing_unit_updated_successfully",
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
			headerTitle: this.translocoService.selectTranslate(
				this.trimmedUnitType + "_unit",
				{},
				"inventoryMasterOtherSetup"
			),
			items: [
				{
					label: this.translocoService.selectTranslate("other_setup", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}`
				},
				{
					label: this.translocoService.selectTranslate(this.trimmedUnitType + "_unit", {}, "inventoryMasterOtherSetup"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterOtherSetup}/${
						this.trimmedUnitType + "-unit"
					}`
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
``;
