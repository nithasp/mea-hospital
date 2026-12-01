import { finalize, Subject, takeUntil } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import {
	CorpCatalogPrescriptionCodeForm,
	CorpCatalogPrescriptionCodeFormModel
} from "@shared/models/forms/corp-catalog-prescription-code.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { CorpCatalogPrescriptionCodePayload } from "@shared/models/payload/corp-catalog-prescription-code-payload";
import { CorpCatalogPrescriptionCodeViewModel } from "@shared/models/view/corp-catalog-prescription-code.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";

@Component({
	selector: "app-prescription-code",
	templateUrl: "./prescription-code.component.html",
	styleUrls: ["./prescription-code.component.scss"]
})
export class PrescriptionCodeComponent extends BaseComponent implements OnInit, AfterViewInit {
	private unSub$: Subject<void> = new Subject<void>();
	private deletedItems: number[] = [];
	private prescriptionCodeList: CorpCatalogPrescriptionCodeViewModel[];
	public routesList: any[];

	public form: FormGroup = this.fb.group({ prescription_code: this.fb.array([]) });
	public columns: any[] = [];
	public isLoading = false;
	public isSaved: boolean = false;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;

	public module: string;
	public isPopoverVisible: boolean;

	public previewTabList: string[] = [];

	private formService;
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
		private catalogWrapperService: CropLabCatalogWrapperService,
		private fb: FormBuilder
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.getRoutesList();

		this.route.queryParams.pipe(this.pickUntil()).subscribe(params => {
			this.module = params["module"];
		});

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

				if (isFormValid) this.savePrescriptionCode();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
			this.loadPrescriptionCodeList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPrescriptionCodeList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPrescriptionCodeList();
	}

	public selectionChangedEvent(value: any, index: number, target_key: string, value_key: string) {
		if (target_key == "intake") {
			const intakeValue = value;

			this.rowsData.at(index)?.patchValue({
				[target_key]: {
					intake_name: intakeValue.value.parent,
					intake_values: intakeValue.value.child
				}
			});
		} else {
			this.rowsData.at(index)?.patchValue({
				[target_key]: value[value_key]
			});
		}
	}

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group<CorpCatalogPrescriptionCodeForm>(new CorpCatalogPrescriptionCodeForm()));
	}

	public removeRow(index: number, codeId: number) {
		this.rowsData.markAsDirty();
		this.rowsData.removeAt(index);
		if (codeId) this.deletedItems.push(codeId);
	}

	get rowsData(): FormArray {
		return this.form.get("prescription_code") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("prescription_code", {}, "corpCatalogMaster"),
				valueFieldPath: ["prescription_code"],
				fieldId: "prescription_code",
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("route", {}, "corpCatalogMaster"),
				valueFieldPath: ["route"],
				fieldId: "route"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispensing_qty", {}, "corpCatalogMaster"),
				valueFieldPath: ["dispensing_qty"],
				fieldId: "dispensing_qty",
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispensing_unit", {}, "corpCatalogMaster"),
				valueFieldPath: ["dispensing_unit"],
				fieldId: "dispensing_unit"
			},
			{
				columnLabel: this.translocoService.selectTranslate("frequency", {}, "corpCatalogMaster"),
				valueFieldPath: ["frequency"],
				fieldId: "frequency"
			},
			{
				columnLabel: this.translocoService.selectTranslate("intake", {}, "corpCatalogMaster"),
				valueFieldPath: ["intake_list"],
				fieldId: "intake_list",
				class: "align-top"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispense_every", {}, "corpCatalogMaster"),
				valueFieldPath: ["dispense_every"],
				fieldId: "dispense_every",
				width: "10rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpCatalogMaster"),
				valueFieldPath: ["status"],
				fieldId: "status",
				width: "14rem"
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
							id: "prescription_code",
							displayValue$: this.translocoService.selectTranslate("prescription_code", {}, "corpCatalogMaster"),
							value: "prescription_code"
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
		this.loadPrescriptionCodeList();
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
		this.loadPrescriptionCodeList();
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public dispensingUnitFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "unit_english",
		module: CATALOG_CONFIG.PHARMACY.key,
		type: "dispensing",
		is_active: 1
	};

	public dispensingUnitApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAutoCompleteEnglishUnit(filter);
	};

	public frequencyFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public frequencyFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAutoCompleteFrequency(filter);
	};

	public intakeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public intakeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAutoCompleteIntake(filter);
	};

	public intakeOptionFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public intakeOptionFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAutoCompleteIntakeOption(filter);
	};

	public loadPrescriptionCodeList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getPrescriptionCode(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.prescriptionCodeList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ prescription_code: this.fb.array([]) });

					this.prescriptionCodeList?.forEach((row: CorpCatalogPrescriptionCodeViewModel) => {
						const mappedData = CorpCatalogPrescriptionCodeFormModel.mapFromViewModel(row);

						let formData = this.fb.group<CorpCatalogPrescriptionCodeForm>(new CorpCatalogPrescriptionCodeForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					if (this.pageConfig.search_text) {
						if (this.prescriptionCodeList.length == 0) return;
					}
					if (this.prescriptionCodeList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private savePrescriptionCode() {
		const payload: CorpCatalogPrescriptionCodePayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogPrescriptionCodeFormModel) => {
			payload.push(CorpCatalogPrescriptionCodePayload.mapFromFormModel(row as CorpCatalogPrescriptionCodeFormModel));
		});

		if (this.deletedItems.length > 0) {
			this.deletedItems.forEach((codeId: number) => {
				this.corpCatalogMasterWrapperService
					.deletePrescriptionCode(codeId)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}

		this.corpCatalogMasterWrapperService
			.savePrescriptionCode(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadPrescriptionCodeList())
			)
			.subscribe({
				next: response => {
					this.isSaved = true;
					this.catalogMasterStateService.goBactToList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getRoutesList() {
		this.corpCatalogMasterWrapperService
			.getRouteWithAction({
				page_no: 1,
				page_size: DEFAULT_PAGE_SIZE,
				is_active: 1
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.routesList = response.content ?? [];
				},
				error: err => {
					if (!this.catalogMasterStateService.isRouteChangeable) this.loadPrescriptionCodeList();
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public preview(index: number) {
		this.previewTabList = [];

		const previewKeys = ["route_name", "dispensing_qty", "dispensing_unit_name", "frequency_name", "intake"];

		for (const key of previewKeys) {
			if (key != "intake") {
				const value = this.rowsData.at(index)?.get(key)?.value;

				if (value) this.previewTabList.push(value);
			} else {
				const value = this.rowsData.at(index)?.get(key)?.value;

				if (value) this.previewTabList.push(`${value.intake_name} : ${value.intake_values.join(", ")}`);
			}
		}

		this.isPopoverVisible = true;
	}

	override ngOnDestroy() {
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
