import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import { PatientVaccinationForm, PatientVaccinationFormModel } from "@shared/models/forms/patient-vaccination.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { PatientVaccinationPayload } from "@shared/models/payload/patient-vaccination.payload";
import { PatientVaccinationView } from "@shared/models/view/patient-vaccination-view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-patient-vaccination-form",
	templateUrl: "./patient-vaccination-form.component.html",
	styleUrls: ["./patient-vaccination-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientVaccinationFormComponent extends BaseComponent implements OnInit {
	@Input() showAddMoreOption = true;
	@Input() isEditMode = false;
	@Input() addedAllergy: PatientVaccinationView[] | undefined = [];
	@Input() patientId: string;

	isLoading: boolean = false;
	editIndex: number;
	patientVaccinationForm: FormGroup<PatientVaccinationForm>;

	locallyAddedPatientVaccination: PatientVaccinationFormModel[] = [];
	locallyDeletedPatientVaccination: string[] = [];
	sourceData: Array<IRadio> = [];
	vaccinationRouteOption: Array<AutoCompleteOption<any>> = [];

	constructor(
		private formBuilder: FormBuilder,
		private masterDataService: MasterDataService,
		private autocompleteService: AutocompleteService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit(): void {
		this.initForm();
		this.getVaccinationSource();
		this.getVaccinationRoute();
		this.getPatientVaccination();
	}

	getVaccinationSource() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.VACCINATION_SOURCE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.sourceData = response.items.map(type => getRadioButtonInfoFromMasterData(type));
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getVaccinationRoute() {
		this.autocompleteService
			.getMasterType(MasterDataEnum.VACCINATION_ROUTE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.vaccinationRouteOption = response;
				}
			});
	}

	getPatientVaccination() {
		if (!this.patientId) {
			return;
		}
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientVaccination(this.patientId)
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
						this.locallyAddedPatientVaccination.push(PatientVaccinationFormModel.mapFromViewModel(item));
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	initForm() {
		this.patientVaccinationForm = this.formBuilder.group(new PatientVaccinationForm());
	}

	addNewForm(isEditMode?: boolean) {
		this.patientVaccinationForm.markAllAsTouched();
		this.patientVaccinationForm.updateValueAndValidity();
		if (this.patientVaccinationForm.invalid) {
			return;
		}
		const formValue = this.patientVaccinationForm.value as PatientVaccinationFormModel;
		if (isEditMode) {
			this.locallyAddedPatientVaccination.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedPatientVaccination.push(formValue);
		}
		this.resetForm();
	}

	onSubmitHandler(): Observable<boolean> {
		const payload = PatientVaccinationPayload.mapFromFormModel(
			this.locallyAddedPatientVaccination,
			this.locallyDeletedPatientVaccination
		);

		return this.patientHealthStatusWrapperService
			.addPatientVaccination(this.patientId, payload)
			.pipe(this.pickFirstOrUntil());
	}

	resetForm() {
		this.editIndex = -1;
		this.patientVaccinationForm.reset();
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedPatientVaccination[index].idInt) {
			this.locallyDeletedPatientVaccination.push(this.locallyAddedPatientVaccination[index].idInt as string);
		}
		this.locallyAddedPatientVaccination.splice(index, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	editClickHandler(data: { index: number | null; data: any }) {
		this.editIndex = data.index as number;
		const formData = data.data as PatientVaccinationFormModel;
		this.patientVaccinationForm.patchValue(formData);
	}

	validatorConfig: validatorFnType<FormGroup<PatientVaccinationForm>> = () => ({
		group: this.patientVaccinationForm,
		fields: ["vaccineName", "lotBatch", "dose", "route", "age", "dateOfVaccination", "source", "vaccinationBy", "note"]
	});

	onChangeSourceType(sourceId: number) {
		const sourceName = this.sourceData.find(item => item.value === sourceId);
		this.patientVaccinationForm.controls.vaccinationSource.setValue(sourceName?.label as string);
	}

	routeSelection(data: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>) {
		this.patientVaccinationForm.controls.vaccinationRoute.setValue(
			(data as AutoCompleteOption<IMasterData>)?.value as string
		);
	}
}
