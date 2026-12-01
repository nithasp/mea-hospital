import { EMPTY, Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AddictionTypeEnum } from "@shared/enums/addiction-type.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import { PatientAddictionForm, PatientAddictionFormModel } from "@shared/models/forms/patient-addiction.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { PatientAddictionPayload } from "@shared/models/payload/patient-addiction.payload";
import { PatientAddictionView } from "@shared/models/view/patient-addiction-view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-patient-addiction-form",
	templateUrl: "./patient-addiction-form.component.html",
	styleUrls: ["./patient-addiction-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientAddictionFormComponent extends BaseComponent implements OnInit {
	@Input() showAddMoreOption = true;
	@Input() isEditMode = false;
	@Input() addedAddiction: PatientAddictionView[] | undefined = [];
	@Input() patientId: string;

	isLoading: boolean = false;
	editIndex: number;
	patientAddictionForm: FormGroup<PatientAddictionForm>;

	locallyAddedAddiction: PatientAddictionFormModel[] = [];
	locallyDeletedAddiction: string[] = [];
	additionType: Array<IRadio> = [];
	frequencyOption: Array<AutoCompleteOption<any>> = [];
	editFrequenciesFlag = false;

	constructor(
		private formBuilder: FormBuilder,
		private masterDataService: MasterDataService,
		private autocompleteService: AutocompleteService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.initForm();
		this.getAddictionType();
		this.getPatientAddictionData();
	}

	initForm() {
		this.patientAddictionForm = this.formBuilder.group(new PatientAddictionForm());
	}

	getAddictionType() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ADDICTION_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.additionType = response.items.map(type => getRadioButtonInfoFromMasterData(type));
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getPatientAddictionData() {
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientAddiction(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
					response.items.map(item => {
						this.locallyAddedAddiction.push(PatientAddictionFormModel.mapFromViewModel(item));
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addNewForm(isEditMode?: boolean) {
		this.patientAddictionForm.markAllAsTouched();
		this.patientAddictionForm.updateValueAndValidity();
		if (this.patientAddictionForm.invalid) {
			return;
		}
		const formValue = this.patientAddictionForm.value as PatientAddictionFormModel;
		if (isEditMode) {
			this.locallyAddedAddiction.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedAddiction.push(formValue);
		}
		this.resetForm();
	}

	onSubmitHandler(): Observable<boolean> {
		const payload = PatientAddictionPayload.mapFromFormModel(this.locallyAddedAddiction, this.locallyDeletedAddiction);

		return this.patientHealthStatusWrapperService
			.addPatientAddiction(this.patientId, payload)
			.pipe(this.pickFirstOrUntil());
	}

	resetForm() {
		this.editIndex = -1;
		this.patientAddictionForm.reset();
		this.resetFrequenciesFlag();
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedAddiction[index].idInt) {
			this.locallyDeletedAddiction.push(this.locallyAddedAddiction[index].idInt as string);
		}
		this.locallyAddedAddiction.splice(index, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	editClickHandler(data: { index: number | null; data: any }) {
		this.editIndex = data.index as number;
		const formData = data.data as PatientAddictionFormModel;
		this.patientAddictionForm.patchValue(formData);
		this.resetFrequenciesFlag();
	}

	resetFrequenciesFlag() {
		this.editFrequenciesFlag = !this.editFrequenciesFlag;
	}

	validatorConfig: validatorFnType<FormGroup<PatientAddictionForm>> = () => ({
		group: this.patientAddictionForm,
		fields: ["addictionType", "addictionName", "frequency", "duration", "note"]
	});

	onChangeAddictionType(addictionId: number) {
		this.patientAddictionForm.controls.addictionFrequencyId.reset();
		this.resetFrequenciesFlag();
	}

	frequencySelection(data: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>) {
		this.patientAddictionForm.controls.addictionFrequency.setValue(
			(data as AutoCompleteOption<IMasterData>)?.value as string
		);
	}

	frequencies = (): Observable<Array<AutoCompleteOption<IMasterData>>> => {
		const addictionFrequency = this.getAddictionFrequencyEnum(
			this.patientAddictionForm.controls.addictionTypeId?.value as number
		);
		return addictionFrequency ? this.autocompleteService.getMasterType(addictionFrequency as MasterDataEnum) : EMPTY;
	};

	private getAddictionFrequencyEnum(addictionId: number) {
		const additionName = this.additionType.find(item => item.value === addictionId);
		this.patientAddictionForm.controls.addictionType.setValue(additionName?.label as string);

		if (additionName?.label === AddictionTypeEnum.CIGARETTE) {
			return MasterDataEnum.CIGARETTE_FREQUENCY;
		} else if (additionName?.label === AddictionTypeEnum.ALCOHOL) {
			return MasterDataEnum.ALCOHOL_FREQUENCY;
		} else if (additionName?.label === AddictionTypeEnum.NARCOTIC) {
			return MasterDataEnum.NARCOTIC_FREQUENCY;
		}
		return null;
	}
}
