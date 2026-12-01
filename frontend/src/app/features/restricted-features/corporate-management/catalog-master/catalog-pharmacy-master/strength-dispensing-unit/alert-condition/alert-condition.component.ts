import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { Subject, finalize, of, takeUntil } from "rxjs";
import { AbstractControl, FormArray, FormBuilder, FormGroup } from "@angular/forms";
import {
	CorpCatalogAlertConditionForm,
	CorpCatalogAlertConditionFormModel
} from "@shared/models/forms/corp-catalog-alert-condition.form";
import { ALERT_CONDITION_CONFIG } from "@shared/constants/alert-condition-config";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CorpCatalogAlertConditionViewModel } from "@shared/models/view/corp-catalog-alert-condition.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpCatalogAlertConditionPayload } from "@shared/models/payload/corp-catalog-alert-condition-payload";

@Component({
	selector: "app-alert-condition",
	templateUrl: "./alert-condition.component.html",
	styleUrls: ["./alert-condition.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class AlertConditionComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("drugControlForm") drugControlForm: TemplateRef<any>;

	private unSub$: Subject<void> = new Subject<void>();
	public isLoading = false;
	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		module: ""
	};
	private formService;
	private saveProgress: "notStarted" | "started" | "saved" = "notStarted";

	public radioData: IRadio[] = [
		{
			value: 1,
			description: "notify_ordering_person"
		},
		{
			value: 0,
			description: "reason_required"
		},
		{
			value: -1,
			description: "order_blocked"
		}
	];

	public alertConditions: Array<{ title: string; tip: string; row_span?: string; templateRef?: TemplateRef<any> }> = [];

	public requiredFormFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "form_name",
		is_active: 1
	};

	public alertFormArray: FormGroup = this.fb.group({ alertConditions: this.fb.array([]) });

	public alertFormData: CorpCatalogAlertConditionViewModel[];

	get rowsData(): FormArray {
		return this.alertFormArray.get("alertConditions") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	constructor(
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private catalogMasterStateService: CatalogMasterStateService,
		private corpCatalogMasterWrapperService: CorpCatalogMasterWrapperService,
		private utilityService: UtilityService
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.loadAlertConditions();

		this.catalogMasterStateService._isValidationTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				this.alertFormArray.markAllAsTouched();

				const isFormValid = this.alertFormArray.valid;

				// this.catalogMasterStateService.setFormValid(isFormValid);
			}
		});

		this.catalogMasterStateService._isSaveTriggered$.pipe(takeUntil(this.unSub$)).subscribe((value: boolean) => {
			if (value) {
				const isFormValid = this.alertFormArray.valid;

				if (isFormValid) this.saveAlertCondition();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.alertConditions = [
				{
					title: "allergy",
					tip: "allergy_tip"
				},
				{
					title: "child",
					tip: "child_tip"
				},
				{
					title: "sex",
					tip: "sex_tip"
				},
				{
					title: "pregnancy_lactation",
					tip: "pregnancy_lactation_tip"
				},
				{
					title: "g6pd",
					tip: "g6pd_tip"
				},
				{
					title: "drug_control",
					tip: "drug_control_tip",
					row_span: "row-span-3",
					templateRef: this.drugControlForm
				},
				{
					title: "max_dispensing_qty",
					tip: "max_dispensing_qty_tip"
				},
				{
					title: "check_history",
					tip: "check_history_tip"
				}
			];
		}, TABLE_LOAD_DELAY);
	}

	private getFormGroupByName(name: string): FormGroup | null {
		return this.rowsData.controls.find((control: AbstractControl) => {
			return control.get("alert_condition_name")?.value === name;
		}) as FormGroup | null;
	}

	public getAlertConditionName(name: string): FormGroup {
		let path = "";

		for (const value of Object.values(ALERT_CONDITION_CONFIG)) {
			if (value.key == name) {
				path = value.label;
			}
		}
		return (
			this.getFormGroupByName(path) ?? this.fb.group<CorpCatalogAlertConditionForm>(new CorpCatalogAlertConditionForm())
		);
	}

	public loadAlertConditions() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getAlertConditions(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (!Array.isArray(response?.data)) {
						this.utilityService.displayErrorSnackbarWithMessage(response.data);
						return;
					}

					response.data.forEach((row: CorpCatalogAlertConditionViewModel) => {
						const mappedData = CorpCatalogAlertConditionFormModel.mapFromViewModel(row);

						let formData = this.fb.group<CorpCatalogAlertConditionForm>(new CorpCatalogAlertConditionForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	requiredFormApi = (filters: ICommonFiltersV2 | any) => {
		return of();
		// return this.labCatalogService.getAutoCompleteRequiredForm(filters);
	};

	private saveAlertCondition() {
		if (this.saveProgress == "started") return;

		const payload: CorpCatalogAlertConditionPayload[] = [];

		this.saveProgress = "started";

		this.formValues?.forEach((row: CorpCatalogAlertConditionFormModel) => {
			payload.push(CorpCatalogAlertConditionPayload.mapFromFormModel(row as CorpCatalogAlertConditionFormModel));
		});

		this.corpCatalogMasterWrapperService
			.updateAlertConditions(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.saveProgress = "saved";
					this.catalogMasterStateService.goBactToList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
