import { finalize, Subject, takeUntil } from "rxjs";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { CorpCatalogUnitForm, CorpCatalogUnitFormModel } from "@shared/models/forms/corp-catalog-unit.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { CorpCatalogUnitPayload } from "@shared/models/payload/corp-catalog-unit-payload";
import { CorpCatalogUnitViewModel } from "@shared/models/view/corp-catalog-unit.view";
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
	selector: "app-unit-table-form",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		InputTextComponent,
		InputSlideToggleComponent,
		PageFiltersComponent
	],
	templateUrl: "./unit-table-form.component.html",
	styleUrls: ["./unit-table-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class UnitTableFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() unitType: string = "order";
	@Input() module: string;

	public isLoading: boolean = false;
	private saveProgress: "notStarted" | "started" | "saved" = "notStarted";
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		type: "",
		module: ""
	};
	public totalItems: number = 0;

	private unSub$: Subject<void> = new Subject<void>();

	private deletedItems: number[] = [];
	public columns: any[] = [];
	private unitList: CorpCatalogUnitViewModel[];

	public form: FormGroup = this.fb.group({ unit: this.fb.array([]) });

	private formService;
	public stateService;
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
		private route: ActivatedRoute,
		private router: Router
	) {
		super();
		this.catalogMasterStateService.resetState();
		this.formService = new FormService(this.translocoService, this.utilityService);
		this.stateService = new CatalogMasterStateService(this.router);
	}

	ngOnInit(): void {
		this.route.queryParams.pipe(this.pickUntil()).subscribe(params => {
			this.module = params["module"] || this.module;
			this.unitType = params["type"] || this.unitType;
			this.pageConfig.module = this.module;
			this.pageConfig.type = this.unitType;
		});

		this.route.queryParams.pipe(this.pickUntil()).subscribe(params => {
			this.module = params["module"] || this.module;
			this.unitType = params["type"] || this.unitType;
			this.pageConfig.module = this.module;
			this.pageConfig.type = this.unitType;
		});

		this.stateService._isValidationTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				this.form.markAllAsTouched();

				const isFormValid = this.form.valid;

				this.stateService.setFormValid(isFormValid);
				this.catalogMasterStateService.setFormValid(isFormValid);
			}
		});

		this.stateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				const isFormValid = this.form.valid;

				if (isFormValid) this.saveUnit();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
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
							displayValue$: this.translocoService.selectTranslate("unit_english", {}, "corpCatalogMaster"),
							value: "unit_english"
						},
						{
							id: "unit_local",
							displayValue$: this.translocoService.selectTranslate("unit_local", {}, "corpCatalogMaster"),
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

		this.rowsData.push(this.fb.group<CorpCatalogUnitForm>(new CorpCatalogUnitForm()));
	}

	public removeRow(index: number, unitId: number) {
		this.rowsData.removeAt(index);
		if (unitId) this.deletedItems.push(unitId);
	}

	get rowsData(): FormArray {
		return this.form.get("unit") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate(`${this.unitType}_unit_name`, {}, "corpCatalogMaster"),
				valueFieldPath: ["unit_english"],
				fieldId: "unit_english"
			},
			{
				columnLabel: this.translocoService.selectTranslate(`${this.unitType}_unit_name_th`, {}, "corpCatalogMaster"),
				valueFieldPath: ["unit_local"],
				fieldId: "unit_local"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpCatalogMaster"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				width: "6rem"
			}
		];
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public loadUnitList() {
		this.isLoading = true;

		this.pageConfig.type = this.unitType;
		this.pageConfig.module = this.module;

		this.corpCatalogMasterWrapperService
			.getCatalogUnit(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.unitList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ unit: this.fb.array([]) });

					this.unitList?.forEach((row: CorpCatalogUnitViewModel) => {
						const mappedData = CorpCatalogUnitFormModel.mapFromViewModel(row);

						let formData = this.fb.group<CorpCatalogUnitForm>(new CorpCatalogUnitForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					this.formService.setInitialFormValue(this.formValues);
					if (this.pageConfig.search_text) {
						if (this.unitList.length == 0) return;
					}
					if (this.unitList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	get isSaved(): boolean {
		return this.saveProgress == "saved";
	}

	public saveUnit() {
		if (this.saveProgress == "started") return;

		this.saveProgress = "started";

		const payload: CorpCatalogUnitPayload[] = [];

		this.formValues?.forEach((row: CorpCatalogUnitFormModel) => {
			row.module = this.module;
			row.type = this.unitType;

			payload.push(CorpCatalogUnitPayload.mapFromFormModel(row as CorpCatalogUnitFormModel));
		});

		if (this.deletedItems.length > 0) {
			this.deletedItems.forEach((unitId: number) => {
				this.corpCatalogMasterWrapperService
					.deleteUnit(unitId)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}

		this.corpCatalogMasterWrapperService
			.saveCatalogUnit(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					if (!this.catalogMasterStateService.isRouteChangeable) this.loadUnitList();
				})
			)
			.subscribe({
				next: response => {
					this.saveProgress = "saved";

					this.stateService.goBactToList();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	override ngOnDestroy() {
		this.stateService.resetState();
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
