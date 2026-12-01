import { finalize, Subject, takeUntil } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import {
	CorpCatalogDrugSeverityForm,
	CorpCatalogDrugSeverityFormModel
} from "@shared/models/forms/corp-catalog-drug-severity.form";
import { CorpCatalogDrugSeverityPayload } from "@shared/models/payload/corp-catalog-drug-severity-payload";
import { CorpCatalogDrugSeverityViewModel } from "@shared/models/view/corp-catalog-drug-severity.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Component({
	selector: "app-drug-severity",
	templateUrl: "./drug-severity.component.html",
	styleUrls: ["./drug-severity.component.scss"]
})
export class DrugSeverityComponent extends BaseComponent implements OnInit, AfterViewInit {
	private unSub$: Subject<void> = new Subject<void>();
	private drugSeverityList: CorpCatalogDrugSeverityViewModel[];

	public form: FormGroup = this.fb.group({ drug_severity: this.fb.array([]) });
	public columns: any[] = [];
	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public module: string;

	private formService;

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

				if (isFormValid) this.saveDrugSeverity();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadDrugSeverity();
		}, TABLE_LOAD_DELAY);
	}

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group<CorpCatalogDrugSeverityForm>(new CorpCatalogDrugSeverityForm()));
	}

	get rowsData(): FormArray {
		return this.form.get("drug_severity") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("severity_type", {}, "corpCatalogMaster"),
				valueFieldPath: ["severity_type"],
				fieldId: "severity_type",
				width: "35%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity_status", {}, "corpCatalogMaster"),
				valueFieldPath: ["severity_status"],
				fieldId: "severity_status",
				width: "45%"
			}
		];
	}

	public hasChanges() {
		return this.rowsData.pristine ?? this.formService.justCompareValues(this.formValues);
	}

	public loadDrugSeverity() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getDrugSeverityList()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.drugSeverityList = response.content ?? [];

					this.form = this.fb.group({ drug_severity: this.fb.array([]) });

					this.drugSeverityList?.forEach((row: CorpCatalogDrugSeverityViewModel) => {
						const mappedData = CorpCatalogDrugSeverityFormModel.mapFromViewModel(row);

						let formData = this.fb.group<CorpCatalogDrugSeverityForm>(new CorpCatalogDrugSeverityForm());

						formData.patchValue(mappedData);

						this.rowsData.push(formData);
					});

					this.formService.setInitialFormValue(this.formValues);

					if (this.drugSeverityList.length == 0) this.addRow();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private saveDrugSeverity() {
		const payload: CorpCatalogDrugSeverityPayload[] = [];

		if (this.hasChanges()) {
			this.catalogMasterStateService.goBactToList();
			return;
		}

		this.isSaved = false;

		this.formValues?.forEach((row: CorpCatalogDrugSeverityFormModel) => {
			payload.push(CorpCatalogDrugSeverityPayload.mapFromFormModel(row as CorpCatalogDrugSeverityFormModel));
		});

		this.corpCatalogMasterWrapperService
			.saveDrugSeverity(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.loadDrugSeverity())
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
