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
import { CatalogSpecimenForm, CorpCatalogSpecimenFormModel } from "@shared/models/forms/corp-catalog-specimen.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { CorpCatalogSpecimenPayload } from "@shared/models/payload/corp-catalog-specimen-payload";
import { CorpCatalogSpecimenViewModel } from "@shared/models/view/corp-catalog-specimen.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";

@Component({
	selector: "app-specimen",
	templateUrl: "./specimen.component.html",
	styleUrls: ["./specimen.component.scss"]
})
export class SpecimenComponent extends BaseComponent implements OnInit, AfterViewInit {
	private unSub$: Subject<void> = new Subject<void>();
	private deletedItems: number[] = [];
	private specimenList: CorpCatalogSpecimenViewModel[];

	public form: FormGroup = this.fb.group({ specimen: this.fb.array([]) });
	public columns: any[] = [];
	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		module: ""
	};
	public totalItems: number = 0;

	public module: string;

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
		private fb: FormBuilder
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

				if (isFormValid) this.saveSpecimen();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
			this.loadSpecimenList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadSpecimenList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadSpecimenList();
	}

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group<CatalogSpecimenForm>(new CatalogSpecimenForm()));
	}

	public removeRow(index: number, specimenId: number) {
		this.rowsData.removeAt(index);
		if (specimenId) this.deletedItems.push(specimenId);
	}

	get rowsData(): FormArray {
		return this.form.get("specimen") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("specimen_id", {}, "corpCatalogMaster"),
				valueFieldPath: ["specimen_id"],
				fieldId: "specimen_id"
			},
			{
				columnLabel: this.translocoService.selectTranslate("speciment_description", {}, "corpCatalogMaster"),
				valueFieldPath: ["specimen_detail"],
				fieldId: "specimen_detail"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpCatalogMaster"),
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
							id: "specimen_id",
							displayValue$: this.translocoService.selectTranslate("specimen_id", {}, "corpCatalogMaster"),
							value: "specimen_id"
						},
						{
							id: "specimen_detail",
							displayValue$: this.translocoService.selectTranslate("specimen_detail", {}, "corpCatalogMaster"),
							value: "specimen_detail"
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
		this.loadSpecimenList();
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
		this.loadSpecimenList();
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public loadSpecimenList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getSpecimenList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.specimenList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ specimen: this.fb.array([]) });

					this.specimenList?.forEach((row: CorpCatalogSpecimenViewModel) => {
						const mappedData = CorpCatalogSpecimenFormModel.mapFromViewModel(row);

						let formData = this.fb.group<CatalogSpecimenForm>(new CatalogSpecimenForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					if (this.specimenList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private saveSpecimen() {
		const payload: CorpCatalogSpecimenPayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogSpecimenFormModel) => {
			row.module = this.module;
			payload.push(CorpCatalogSpecimenPayload.mapFromFormModel(row as CorpCatalogSpecimenFormModel));
		});

		if (this.deletedItems.length > 0) {
			this.deletedItems.forEach((specimenId: number) => {
				this.corpCatalogMasterWrapperService
					.deleteSpecimen(specimenId)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}

		this.corpCatalogMasterWrapperService
			.saveSpecimen(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadSpecimenList())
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
