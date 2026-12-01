import { finalize, Subject, takeUntil } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { RadiologyModalityForm, RadiologyModalityFormModel } from "@shared/models/forms/corp-radiology-modality.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { CorpRadiologyModalityPayload } from "@shared/models/payload/corp-radiology-modality-payload";
import { CorpRadiologyModalityViewModel } from "@shared/models/view/corp-radiology-modality.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";

@Component({
	selector: "app-modality-type",
	templateUrl: "./modality-type.component.html",
	styleUrls: ["./modality-type.component.scss"]
})
export class ModalityTypeComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		module: ""
	};
	public totalItems: number = 0;

	public module: string;

	private unSub$: Subject<void> = new Subject<void>();

	private deletedItems: number[] = [];
	public columns: any[] = [];
	private modalityList: CorpRadiologyModalityViewModel[];

	public form: FormGroup = this.fb.group({ modality: this.fb.array([]) });

	private formService;
	public showActiveItems = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };
	public isFilterEmpty: boolean = true;
	public filterConfig: Array<IFilterConfig> = [];
	public isHandlingFilter: boolean = false;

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
			this.pageConfig.module = params["module"];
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

				if (isFormValid) this.saveModality();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadModalityList();
			this.setFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadModalityList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadModalityList();
	}

	public addRow() {
		this.form.markAllAsTouched();
		this.rowsData.push(this.fb.group<RadiologyModalityForm>(new RadiologyModalityForm()));
		this.isHandlingFilter = true;
	}

	public removeRow(index: number, modalityId: number) {
		this.rowsData.removeAt(index);
		if (modalityId) this.deletedItems.push(modalityId);
	}

	get rowsData(): FormArray {
		return this.form.get("modality") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("modality_id", {}, "corpCatalogMaster"),
				valueFieldPath: ["modality_id"],
				fieldId: "modality_id"
			},
			{
				columnLabel: this.translocoService.selectTranslate("modality_name", {}, "corpCatalogMaster"),
				valueFieldPath: ["modality_name"],
				fieldId: "modality_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("description", {}, "corpCatalogMaster"),
				valueFieldPath: ["modality_desc"],
				fieldId: "modality_desc"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ris_code", {}, "corpCatalogMaster"),
				valueFieldPath: ["ris_code"],
				fieldId: "ris_code"
			},
			{
				columnLabel: this.translocoService.selectTranslate("connect_to_ris", {}, "corpCatalogMaster"),
				valueFieldPath: ["connect_to_ris"],
				fieldId: "connect_to_ris",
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
							id: "modality_id",
							displayValue$: this.translocoService.selectTranslate("modality_id", {}, "corpCatalogMaster"),
							value: "modality_id"
						},
						{
							id: "modality_name",
							displayValue$: this.translocoService.selectTranslate("modality_name", {}, "corpCatalogMaster"),
							value: "modality_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.isHandlingFilter = true;
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadModalityList();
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

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public loadModalityList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getRadiologyModality(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.modalityList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ modality: this.fb.array([]) });

					this.modalityList?.forEach((row: CorpRadiologyModalityViewModel) => {
						const mappedData = RadiologyModalityFormModel.mapFromViewModel(row);

						let formData = this.fb.group<RadiologyModalityForm>(new RadiologyModalityForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);
					if (this.modalityList.length == 0 && this.pageConfig.search_text) {
						return;
					} else {
						this.addRow();
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private saveModality() {
		const payload: CorpRadiologyModalityPayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: RadiologyModalityFormModel) => {
			row.module = this.module;
			payload.push(CorpRadiologyModalityPayload.mapFromFormModel(row as RadiologyModalityFormModel));
		});

		if (this.deletedItems.length > 0) {
			this.deletedItems.forEach((modalityId: number) => {
				this.corpCatalogMasterWrapperService
					.deleteModality(modalityId)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}

		this.corpCatalogMasterWrapperService
			.saveRadiologyModality(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadModalityList())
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
