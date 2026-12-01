import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { Subject, finalize, takeUntil } from "rxjs";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CorpCatalogPrescriptionFrequencyPayload } from "@shared/models/payload/corp-catalog-prescription-value-payload";
import {
	CorpCatalogPrescriptionFrequencyForm,
	CorpCatalogPrescriptionFrequencyFormModel
} from "@shared/models/forms/corp-catalog-prescription-value.form";
import { CorpCatalogPrescriptionFrequencyViewModel } from "@shared/models/view/corp-catalog-prescription-value.view";

@Component({
	selector: "app-frequency",
	templateUrl: "./frequency.component.html",
	styleUrls: ["./frequency.component.scss"]
})
export class FrequencyComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() module: string;

	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;

	private unSub$: Subject<void> = new Subject<void>();

	private deletedItems: number[] = [];
	public columns: any[] = [];
	private frequencyList: CorpCatalogPrescriptionFrequencyViewModel[];

	public form: FormGroup = this.fb.group({ frequency: this.fb.array([]) });

	private formService;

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
		});

		this.catalogMasterStateService._isValidationTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				this.form.markAllAsTouched();

				const isFormValid = this.form.valid;

				if (!isFormValid) this.utilityService.scrollToError();

				this.catalogMasterStateService.setFormValid(isFormValid);
			}
		});

		this.catalogMasterStateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				const isFormValid = this.form.valid;

				if (isFormValid) this.saveFrequency();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadFrequencyList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadFrequencyList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadFrequencyList();
	}

	public addRow() {
		this.form.markAllAsTouched();

		let formData = this.fb.group<CorpCatalogPrescriptionFrequencyForm>(new CorpCatalogPrescriptionFrequencyForm());

		this.rowsData.push(formData);
	}

	public removeRow(index: number, categoryId: number) {
		this.rowsData.markAsDirty();
		this.rowsData.removeAt(index);
		if (categoryId) this.deletedItems.push(categoryId);
	}

	get rowsData(): FormArray {
		return this.form.get("frequency") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("frequency_name", {}, "corpCatalogMaster"),
				valueFieldPath: ["frequency_name"],
				fieldId: "frequency_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("frequency_name_local", {}, "corpCatalogMaster"),
				valueFieldPath: ["frequency_name_local"],
				fieldId: "frequency_name_local"
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity", {}, "corpCatalogMaster"),
				valueFieldPath: ["quantity"],
				fieldId: "quantity"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ipd_standard_time", {}, "corpCatalogMaster"),
				valueFieldPath: ["ipd_standard_time"],
				fieldId: "ipd_standard_time"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpCatalogMaster"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				class: "align-top",
				width: "6rem"
			}
		];
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public loadFrequencyList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getFrequency(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.frequencyList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ frequency: this.fb.array([]) });

					this.frequencyList.forEach((row: CorpCatalogPrescriptionFrequencyViewModel) => {
						const mappedData = CorpCatalogPrescriptionFrequencyFormModel.mapFromViewModel(row);

						let formData = this.fb.group<CorpCatalogPrescriptionFrequencyForm>(
							new CorpCatalogPrescriptionFrequencyForm()
						);

						formData.patchValue(mappedData);

						this._setFrequencyTimeFormInitialData(formData, mappedData.frequency_time_obj ?? []);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private saveFrequency() {
		const payload: CorpCatalogPrescriptionFrequencyPayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogPrescriptionFrequencyFormModel) => {
			payload.push(
				CorpCatalogPrescriptionFrequencyPayload.mapFromFormModel(row as CorpCatalogPrescriptionFrequencyFormModel)
			);
		});

		if (this.deletedItems.length > 0) {
			this.deletedItems.forEach((frequencyId: number) => {
				this.corpCatalogMasterWrapperService
					.deleteFrequency(frequencyId)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}

		this.corpCatalogMasterWrapperService
			.saveFrequency(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadFrequencyList())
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

	private _setFrequencyTimeFormInitialData(
		formData: FormGroup<CorpCatalogPrescriptionFrequencyForm>,
		frequencyTimes: Array<string>
	): void {
		if (formData.value.ipd_standard_time?.is_prn) {
			formData.controls.ipd_standard_time.controls.frequency_time.disable();
		} else {
			formData.controls.ipd_standard_time.controls.frequency_time.clear();
			formData.controls.ipd_standard_time.controls.frequency_time.enable();
		}

		for (const frequencyTime of frequencyTimes) {
			formData.controls.ipd_standard_time.controls.frequency_time.push(
				new FormControl<string | null>(frequencyTime, Validators.required)
			);
		}

		if (formData.value.ipd_standard_time?.is_prn) {
			formData.controls.ipd_standard_time.controls.frequency_time.disable();
		} else {
			// formData.controls.ipd_standard_time.controls.frequency_time.removeAt(0);
			formData.controls.ipd_standard_time.controls.frequency_time.enable();
		}
	}
}
