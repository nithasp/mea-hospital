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
import { CatalogLabClassForm, CorpCatalogLabClassFormModel } from "@shared/models/forms/corp-catalog-lab-class.form";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { CorpCatalogLabClassPayload } from "@shared/models/payload/corp-catalog-lab-class-payload";
import { CorpCatalogLabClassViewModel } from "@shared/models/view/corp-catalog-lab-class.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";

@Component({
	selector: "app-lab-class",
	templateUrl: "./lab-class.component.html",
	styleUrls: ["./lab-class.component.scss"]
})
export class LabClassComponent extends BaseComponent implements OnInit, AfterViewInit {
	private unSub$: Subject<void> = new Subject<void>();
	private deletedItems: number[] = [];
	private labClassList: CorpCatalogLabClassViewModel[];

	public form: FormGroup = this.fb.group({ lab_class: this.fb.array([]) });
	public columns: any[] = [];
	public isLoading = false;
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

				if (isFormValid) this.saveLabClass();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
			this.loadLabClassList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadLabClassList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadLabClassList();
	}

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group<CatalogLabClassForm>(new CatalogLabClassForm()));
	}

	public removeRow(index: number, labClassId: number) {
		this.rowsData.removeAt(index);
		if (labClassId) this.deletedItems.push(labClassId);
	}

	get rowsData(): FormArray {
		return this.form.get("lab_class") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("lab_class_id", {}, "corpCatalogMaster"),
				valueFieldPath: ["lab_class_id"],
				fieldId: "lab_class_id"
			},
			{
				columnLabel: this.translocoService.selectTranslate("lab_class_name", {}, "corpCatalogMaster"),
				valueFieldPath: ["lab_class_name"],
				fieldId: "lab_class_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("description", {}, "corpCatalogMaster"),
				valueFieldPath: ["lab_class_description"],
				fieldId: "lab_class_description"
			},
			{
				columnLabel: this.translocoService.selectTranslate("send_to_lis", {}, "corpCatalogMaster"),
				valueFieldPath: ["send_to_lis"],
				fieldId: "send_to_lis",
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
							id: "lab_class_id",
							displayValue$: this.translocoService.selectTranslate("lab_class_id", {}, "corpCatalogMaster"),
							value: "lab_class_id"
						},
						{
							id: "lab_class_name",
							displayValue$: this.translocoService.selectTranslate("lab_class_name", {}, "corpCatalogMaster"),
							value: "lab_class_name"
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
		this.loadLabClassList();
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
		this.loadLabClassList();
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public loadLabClassList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getLabClass(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.labClassList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ lab_class: this.fb.array([]) });

					this.labClassList?.forEach((row: CorpCatalogLabClassViewModel) => {
						const mappedData = CorpCatalogLabClassFormModel.mapFromViewModel(row);

						let formData = this.fb.group<CatalogLabClassForm>(new CatalogLabClassForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					if (this.labClassList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private saveLabClass() {
		const payload: CorpCatalogLabClassPayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogLabClassFormModel) => {
			row.module = this.module;
			payload.push(CorpCatalogLabClassPayload.mapFromFormModel(row as CorpCatalogLabClassFormModel));
		});

		if (this.deletedItems.length > 0) {
			this.deletedItems.forEach((labClassId: number) => {
				this.corpCatalogMasterWrapperService
					.deleteLabClass(labClassId)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}

		this.corpCatalogMasterWrapperService
			.saveLabClass(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadLabClassList())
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
