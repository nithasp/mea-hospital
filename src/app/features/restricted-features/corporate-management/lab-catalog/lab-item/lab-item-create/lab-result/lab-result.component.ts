import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { LabItemForm, LabItemValueResultForm, LabItemChoiceResultForm } from "@shared/models/forms/corp-lab-item.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SnackbarService } from "@ui/snackbar/snackbar.service";
import { SnackbarData } from "@ui/snackbar/snackbar.type";
import { ITableRowClassFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize } from "rxjs";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";

@Component({
	selector: "app-lab-result",
	templateUrl: "./lab-result.component.html",
	styleUrls: ["./lab-result.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabResultComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() labItemFormControl: FormGroup<LabItemForm>;
	@Input() labResultRawData: any[];
	@Input() labItemId: number | string;
	@Output() tableDataChanged: EventEmitter<any[]> = new EventEmitter<any[]>();
	@Output() labResultBulkDelete: EventEmitter<number> = new EventEmitter<number>();
	@Output() labResultRecordDelete: EventEmitter<number> = new EventEmitter<number>();

	public labResultTypes: IRadio[] = [
		{
			value: "value",
			label: "Value"
		},
		{
			value: "choice",
			label: "Choice"
		},
		{
			value: "text",
			label: "Text"
		}
	];

	public selectedResultType: string;

	public selectedUnit: string;

	public isLoading: boolean = false;
	public rowClassFormatter: ITableRowClassFormatter;
	public isResultUnit: boolean;
	public isDeleteCalled: boolean = false;
	public selectedType: string | null;

  public isAllPatientSelected: boolean = false;
  public isOthersSelected: boolean = false;

	public resultUnitFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "unit_english",
		module: CATALOG_CONFIG.LAB.key,
		type: "result",
		is_active: 1
	};

	public valueColumns: any[] = [
		{
			columnLabel: this.translocoService.selectTranslate("patient_condition", {}, "corporateManagement"),
			valueFieldPath: ["patient_condition"],
			fieldId: "patient_condition",
			minWidth: 250,
			width: "40%"
		},
		{
			columnLabel: this.translocoService.selectTranslate("normal_range", {}, "corporateManagement"),
			tooltip: "normal_range_tooltip",
			tooltipClass: "text-primary-default",
			valueFieldPath: ["normal_range"],
			fieldId: "normal_range",
			width: "23%"
		},
		{
			columnLabel: this.translocoService.selectTranslate("critical_range", {}, "corporateManagement"),
			tooltip: "critical_range_tooltip",
			tooltipClass: "text-warn-default",
			valueFieldPath: ["critical_range"],
			fieldId: "critical_range",
			width: "23%"
		},
		{
			columnLabel: this.translocoService.selectTranslate("diff_value", {}, "corporateManagement"),
			tooltip: "diff_value_tooltip",
			tooltipClass: "text-yellow-default",
			valueFieldPath: ["diff_value"],
			fieldId: "diff_value"
		}
	];

	public choiceColumns: any[] = [
		{
			columnLabel: this.translocoService.selectTranslate("patient_condition", {}, "corporateManagement"),
			valueFieldPath: ["patient_condition"],
			fieldId: "patient_condition",
			width: "30%",
			class: "align-top"
		},
		{
			columnLabel: this.translocoService.selectTranslate("choice", {}, "corporateManagement"),
			valueFieldPath: ["choice"],
			fieldId: "choice"
		}
	];

	public patientCondition: any[];

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private snackbarService: SnackbarService,
		private labCatalogService: CropLabCatalogWrapperService,
		private fb: FormBuilder
	) {
		super();
	}

	public resultUnitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = CATALOG_CONFIG.LAB.key;
		filter.type = "result";
		return this.labCatalogService.getAutoCompleteEnglishUnit(filter);
	};

	ngOnInit() {
		this.getPatientConditions();

		this.selectedResultType = this.labItemFormControl.controls.result_type.value ?? "value";
		this.selectedType = this.labItemFormControl.controls.result_type.value;
		this.selectedUnit = this.labItemFormControl.controls.result_unit_value.value ?? "";
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
		this.unitFieldValidation(this.selectedResultType);
	}

	private setTableConfig() {
		if (!this.labItemId) this.addNewRow();
		this.setRowClassFormatted();
	}

	private getPatientConditions() {
		let filters: any = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			sort_on: "id",
			sort_as: "asc"
		};

		this.labCatalogService
			.getPatientCondition(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientCondition = response.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public changeResultType(selectedResult: string) {
		const snackbarData = new SnackbarData(
			"Are you sure that you want to change the result type? All the previous result will be cleared."
		);
		snackbarData.status = "danger";
		snackbarData.actionLayout = "row";
		snackbarData.hideXClose = true;
		snackbarData.duration = 30000;
		snackbarData.actions = [
			{
				title$: this.translocoService.selectTranslate("cancel", {}, "corporateManagement"),
				callbackFn: () => {
					this.labItemFormControl.patchValue({
						result_type: this.selectedResultType
					});
					this.unitFieldValidation(this.selectedResultType);
					this.snackbarService.dismiss();
				}
			},
			{
				title$: this.translocoService.selectTranslate("confirm_change", {}, "corporateManagement"),
				btnClass: "ml-14",
				callbackFn: () => {
					this.labResultRawData = [];
					this.getPatientConditions();
					this.emitTableDataChanges();
					this.selectedResultType = selectedResult;
					this.addNewRow();
					this.unitFieldValidation(this.selectedResultType);
					this.snackbarService.dismiss();
				}
			}
		];
		this.snackbarService.open(snackbarData);
	}

	private unitFieldValidation(type: string) {
		if (type === "value") {
			this.isResultUnit = true;
			this.labItemFormControl.controls["result_unit"].setValidators([Validators.required]);
		} else {
			this.isResultUnit = false;
			this.labItemFormControl.controls["result_unit"].clearValidators();
			this.labItemFormControl.controls["result_unit"].reset();
		}
		this.labItemFormControl.updateValueAndValidity();
	}

	public changeUnit(selectedUnit: any) {
		this.selectedUnit = selectedUnit.value;
	}

	public addNewRow() {
		let fg;

		if (this.selectedResultType == "value") {
			fg = this.fb.group<LabItemValueResultForm>(new LabItemValueResultForm());
		} else if (this.selectedResultType == "choice") {
			fg = this.fb.group<LabItemChoiceResultForm>(new LabItemChoiceResultForm());
		}

		this.labResultRawData = [...this.labResultRawData, fg];

		this.emitTableDataChanges();
	}

	public removeBulkRecord(index: number) {
		const tempData = [...this.labResultRawData];

		const labResultId = tempData[index].controls.lab_result_id?.value;

		if (labResultId) {
			this.emitLabResultBulkDelete(labResultId);
			tempData.splice(index, 1);

			this.labResultRawData = [...tempData];

			this.emitTableDataChanges();
		} else {
			tempData.splice(index, 1);

			this.labResultRawData = [...tempData];

			this.emitTableDataChanges();
		}
	}

	public addIndividualChoice(type: string, rowIndex: number) {
		const formArray = this.labResultRawData[rowIndex].get(type) as FormArray;

		formArray.push(this.fb.control("", { validators: [Validators.required], nonNullable: true }));

		this.emitTableDataChanges();
	}

  public patientConditionChange(event: { isAllPatientSelected: boolean, isOthersSelected: boolean; rowIndex: number; }) {
    this.isAllPatientSelected = event.isAllPatientSelected;
    this.isOthersSelected = event.isOthersSelected;

    if(this.isAllPatientSelected) {
      const allPatientForm = this.labResultRawData.at(event.rowIndex);
      this.labResultRawData = [allPatientForm];

    }

    this.emitTableDataChanges();
  }

	public emitTableDataChanges() {
		this.tableDataChanged.emit(this.labResultRawData);
	}

	public emitLabResultBulkDelete(recordID: number) {
		this.labResultBulkDelete.emit(recordID);
	}

	public emitLabResultRecordDelete(recordID: number) {
		this.labResultRecordDelete.emit(recordID);
	}

	private setRowClassFormatted() {
		this.rowClassFormatter = {
			"!h-[5rem] min-h-[42px]": (data: any, index) => {
				return true;
			}
		};
	}
}
