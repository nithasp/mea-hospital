import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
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
import { CorpCatalogPrescriptionIntakePayload } from "@shared/models/payload/corp-catalog-prescription-value-payload";
import {
	CorpCatalogPrescriptionIntakeOptionForm,
	CorpCatalogPrescriptionIntakeOptionFormModel,
	CorpCatalogPrescriptionIntakeForm,
	CorpCatalogPrescriptionIntakeFormModel
} from "@shared/models/forms/corp-catalog-prescription-value.form";
import { CorpCatalogPrescriptionIntakeViewModel } from "@shared/models/view/corp-catalog-prescription-value.view";

@Component({
	selector: "app-intake",
	templateUrl: "./intake.component.html",
	styleUrls: ["./intake.component.scss"]
})
export class IntakeComponent extends BaseComponent implements OnInit, AfterViewInit {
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
	private deletedOptions: number[] = [];
	public columns: any[] = [];
	private intakeList: CorpCatalogPrescriptionIntakeViewModel[];

	public form: FormGroup = this.fb.group({ route: this.fb.array([]) });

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

				if (isFormValid) this.saveIntake();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadIntakeList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadIntakeList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadIntakeList();
	}

	public addRow() {
		this.form.markAllAsTouched();

		let formData = this.fb.group<CorpCatalogPrescriptionIntakeForm>(new CorpCatalogPrescriptionIntakeForm());

		const actionForm = formData.get("option_list") as FormArray;

		actionForm.push(
			this.fb.group<CorpCatalogPrescriptionIntakeOptionForm>(new CorpCatalogPrescriptionIntakeOptionForm())
		);

		this.rowsData.push(formData);
	}

	public removeRow(index: number, routeId: number) {
		this.rowsData.markAsDirty();
		this.rowsData.removeAt(index);
		if (routeId) this.deletedItems.push(routeId);
	}

	get rowsData(): FormArray {
		return this.form.get("route") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addOption(index: number) {
		const optionForm = this.rowsData.controls[index].get("option_list") as FormArray;

		optionForm.push(
			this.fb.group<CorpCatalogPrescriptionIntakeOptionForm>(new CorpCatalogPrescriptionIntakeOptionForm())
		);
	}

	public removeOptionRow(routeIndex: number, actionIndex: number, actionID: number) {
		const optionForm = this.rowsData.controls[routeIndex].get("option_list") as FormArray;

		optionForm.removeAt(actionIndex);

		if (actionID) this.deletedOptions.push(actionID);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("intake", {}, "corpCatalogMaster"),
				valueFieldPath: ["intake_name"],
				fieldId: "intake_name",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("intake_th", {}, "corpCatalogMaster"),
				valueFieldPath: ["intake_name_local"],
				fieldId: "intake_name_local",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("option", {}, "corpCatalogMaster"),
				valueFieldPath: ["option_name"],
				fieldId: "option_name",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("option_th", {}, "corpCatalogMaster"),
				valueFieldPath: ["option_name_local"],
				fieldId: "option_name_local",
				class: "align-top",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("option_status", {}, "corpCatalogMaster"),
				valueFieldPath: ["option_is_active"],
				fieldId: "option_is_active",
				class: "align-top",
				width: "6rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("intake_status", {}, "corpCatalogMaster"),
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

	public loadIntakeList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getIntake(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.intakeList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					this.form = this.fb.group({ route: this.fb.array([]) });

					this.intakeList.forEach((row: CorpCatalogPrescriptionIntakeViewModel) => {
						this.corpCatalogMasterWrapperService
							.getIntakeOption(row.id)
							.pipe(this.pickFirstOrUntil())
							.subscribe({
								next: actionResponse => {
									row.option_list = [];

									const mappedData = CorpCatalogPrescriptionIntakeFormModel.mapFromViewModel(row);

									let formData = this.fb.group<CorpCatalogPrescriptionIntakeForm>(
										new CorpCatalogPrescriptionIntakeForm()
									);

									formData.patchValue(mappedData);

									const actionForm = formData.get("option_list") as FormArray;

									if (actionResponse.content.length == 0) {
										let formData = this.fb.group<CorpCatalogPrescriptionIntakeOptionForm>(
											new CorpCatalogPrescriptionIntakeOptionForm()
										);

										actionForm.push(formData);
									} else {
										for (const option of actionResponse.content) {
											const mappedData = CorpCatalogPrescriptionIntakeOptionFormModel.mapFromViewModel(option);

											let formData = this.fb.group<CorpCatalogPrescriptionIntakeOptionForm>(
												new CorpCatalogPrescriptionIntakeOptionForm()
											);

											formData.patchValue(mappedData);

											actionForm.push(formData);
										}
									}

									this.rowsData.push(formData);

									this.formService.setInitialFormValue(this.formValues);
								},
								error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
							});
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private deleteIntake() {
		if (this.deletedItems.length > 0) {
			this.corpCatalogMasterWrapperService
				.deleteRoute("intake", this.deletedItems)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	private deleteOption() {
		if (this.deletedOptions.length > 0) {
			this.corpCatalogMasterWrapperService
				.deleteRoute("intake_option", this.deletedOptions)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	private saveIntake() {
		const payload: CorpCatalogPrescriptionIntakePayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogPrescriptionIntakeFormModel) => {
			payload.push(
				CorpCatalogPrescriptionIntakePayload.mapFromFormModel(row as CorpCatalogPrescriptionIntakeFormModel)
			);
		});

		this.deleteIntake();

		this.deleteOption();

		this.corpCatalogMasterWrapperService
			.saveIntake(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadIntakeList())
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
