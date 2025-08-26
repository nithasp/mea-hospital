import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { BaseComponent } from "@shared/components/base/base.component";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { DiagnosisForm, DiagnosisFormModel } from "@shared/models/forms/diagnosis.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-diagnosis-card",
	templateUrl: "./diagnosis-card.component.html",
	styleUrls: ["./diagnosis-card.component.scss"]
})
export class DiagnosisCardComponent extends BaseComponent implements OnInit {
	@Input() diagnosisData: DiagnosisFormModel[] = [];
	@Input() diagnosisFormArray: FormArray<FormGroup<DiagnosisForm>>;
	options: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "ICD10",
			data: null
		},
		{
			id: 2,
			value: "ICD09",
			data: null
		},
		{
			id: 3,
			value: "ICD08",
			data: null
		},
		{
			id: 4,
			value: "ICD07",
			data: null
		}
	];

	diagnosisEnum = DiagnosisTypeEnum;
	isEdit: boolean = false;
	isPrincipalDiagnosisSelected: boolean = true;
	excludeDiagnosisType: string[] = [];
	@Output() deletedItems = new EventEmitter<{ index: number; diagnosisFormValue: DiagnosisFormModel }>();

	constructor(
		private formBuilder: FormBuilder,
		private masterDataService: MasterDataService,
		private autoCompleteService: AutocompleteService,
		private cdr: ChangeDetectorRef
	) {
		super();
	}

	principanDiagnosisTypeEnum = (pageConfig: ICommonFilters, search: string) => {
		return this.autoCompleteService.getMasterType(MasterDataEnum.DIAGNOSIS_TYPE);
	};

	diagnosisTypeEnum = (pageConfig: ICommonFilters, search: string) => {
		const typeOfDiagnosis = [
			DiagnosisTypeEnum.PRE_ADMISSION_COMPLICATION,
			DiagnosisTypeEnum.COMORBIDITY_DIAGNOSIS,
			DiagnosisTypeEnum.OTHER_DIAGNOSIS,
			DiagnosisTypeEnum.EXTERNAL_CAUSE_OF_INJURY,
			DiagnosisTypeEnum.OPERATION_AND_PROCEDURE
		];
		return this.isPrincipalDiagnosisSelected
			? this.autoCompleteService.getMasterType(MasterDataEnum.DIAGNOSIS_TYPE, {}, typeOfDiagnosis)
			: this.autoCompleteService.getMasterType(MasterDataEnum.DIAGNOSIS_TYPE);
	};

	ngOnInit() {
		this.checkIsPrincipalDiagnosisSelected();
		this.initiateComponent();
	}

	initiateComponent() {
		// this.diagnosisFormArray = this.formBuilder.array<FormGroup<DiagnosisForm>>([]);
	}

	patchValue() {
		if (this.diagnosisData) {
			this.diagnosisData.map(item => {
				const formGroup = this.formBuilder.group(new DiagnosisForm());
				formGroup.patchValue(item);
				this.diagnosisFormArray.push(formGroup);
			});
		}
	}

	upadateDiagnosisFormArray() {}

	onDiagnosisTypeSelect(
		data: AutoCompleteOption<IMasterData> | AutoCompleteOption<IMasterData>[],
		diagnosisFormGroup: FormGroup<DiagnosisForm>,
		index: number
	) {
		if (!data) return;
		diagnosisFormGroup.controls.diagnosisTypeValue.patchValue((data as AutoCompleteOption<any>)?.value as string);
		this.checkIsPrincipalDiagnosisSelected();
	}

	onLockUnlock(control: FormControl) {
		control.setValue(!control.value);
	}

	onRemoveDiagnosis(index: number, diagnosisFormGroup: FormGroup<DiagnosisForm>) {
		this.deletedItems.emit({ index, diagnosisFormValue: diagnosisFormGroup.value as DiagnosisFormModel });
		this.checkIsPrincipalDiagnosisSelected();
	}

	onNoteToggleChange(event: MatSlideToggleChange, control: FormControl) {
		control.setValue(event.checked);
	}

	getFormValue() {
		return [...this.diagnosisFormArray.value];
	}

	editDiagnosisType() {
		this.isEdit = !this.isEdit;
	}

	checkIsPrincipalDiagnosisSelected() {
		const data = this.diagnosisFormArray.controls.find(
			item => item.controls.diagnosisTypeValue.value === DiagnosisTypeEnum.PRINCIPLE_DIAGNOSIS
		);
		if (data) this.isPrincipalDiagnosisSelected = true;
		else this.isPrincipalDiagnosisSelected = false;
		this.editDiagnosisType();
	}

	getDiagnosisTypeEnum = (diagnosisFormGroup: FormGroup<DiagnosisForm>) => {
		return (pageConfig: ICommonFilters, search: string) => {
			const typeOfDiagnosis = [
				DiagnosisTypeEnum.PRE_ADMISSION_COMPLICATION,
				DiagnosisTypeEnum.COMORBIDITY_DIAGNOSIS,
				DiagnosisTypeEnum.OTHER_DIAGNOSIS,
				DiagnosisTypeEnum.EXTERNAL_CAUSE_OF_INJURY,
				DiagnosisTypeEnum.OPERATION_AND_PROCEDURE
			];
			return this.isPrincipalDiagnosisSelected
				? diagnosisFormGroup.controls.diagnosisTypeValue.value === DiagnosisTypeEnum.PRINCIPLE_DIAGNOSIS
					? this.autoCompleteService.getMasterType(MasterDataEnum.DIAGNOSIS_TYPE)
					: this.autoCompleteService.getMasterType(MasterDataEnum.DIAGNOSIS_TYPE, {}, typeOfDiagnosis)
				: this.autoCompleteService.getMasterType(MasterDataEnum.DIAGNOSIS_TYPE);
		};
	};
}
