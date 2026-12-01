import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDatepicker } from "@angular/material/datepicker";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatDate, getCurrentDateTime, getDateFromYear } from "@shared/functions/date.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import {
	PatientChronicDiseaseForm,
	PatientChronicDiseaseFormModel
} from "@shared/models/forms/patient-chronic-disease.form";
import { PatientChronicDiseasePayload } from "@shared/models/payload/patient-chronic-disease.payload";
import { ChronicDiseaseViewModel } from "@shared/models/view/chronic-disease.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";

@Component({
	selector: "app-patient-past-history-form",
	templateUrl: "./patient-past-history-form.component.html",
	styleUrls: ["./patient-past-history-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientPastHistoryFormComponent extends BaseComponent implements OnInit {
	@Input() showAddMoreOption = true;
	@Input() isEditMode = false;
	@Input() addedChronicDisease: ChronicDiseaseViewModel[] | undefined = [];
	@Input() patientId: string;
	editIndex: number;
	patientChronicDiseaseForm: FormGroup<PatientChronicDiseaseForm>;
	isLoading: boolean = false;
	locallyAddedChronicDisease: PatientChronicDiseaseFormModel[] = [];
	locallyDeletedChronicDisease: string[] = [];
	todayDate = getCurrentDateTime();
	monthValidatorDate = getCurrentDateTime() || null;

	constructor(
		private formBuilder: FormBuilder,
		private utilityService: UtilityService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
		private autocompleteService: AutocompleteService
	) {
		super();
	}

	ngOnInit(): void {
		this.initForm();
		this.getPatientPastHistory();
	}

	initForm() {
		this.patientChronicDiseaseForm = this.formBuilder.group(new PatientChronicDiseaseForm());
	}

	getPatientPastHistory() {
		if (!this.patientId) {
			return;
		}
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientPastHistory(this.patientId)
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
						this.locallyAddedChronicDisease.push(PatientChronicDiseaseFormModel.mapFromViewModel(item));
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addNewForm(isEditMode?: boolean) {
		this.patientChronicDiseaseForm.markAllAsTouched();
		this.patientChronicDiseaseForm.updateValueAndValidity();
		if (this.patientChronicDiseaseForm.invalid) {
			return;
		}
		const formValue = this.patientChronicDiseaseForm.value as PatientChronicDiseaseFormModel;
		formValue.year = formValue.year && formatDate(formValue.year as string, "YYYY");
		if (isEditMode) {
			this.locallyAddedChronicDisease.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedChronicDisease.push(formValue);
		}
		this.resetForm();
	}

	onSubmitHandler(): Observable<boolean> {
		const payload = PatientChronicDiseasePayload.mapFromFormModel(
			this.locallyAddedChronicDisease,
			this.locallyDeletedChronicDisease
		);
		return this.patientHealthStatusWrapperService
			.addPatientPastHistory(this.patientId, payload)
			.pipe(this.pickFirstOrUntil());
	}

	resetForm() {
		this.editIndex = -1;
		this.patientChronicDiseaseForm.reset();
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedChronicDisease[index].idInt) {
			this.locallyDeletedChronicDisease.push(this.locallyAddedChronicDisease[index].idInt as string);
		}
		this.locallyAddedChronicDisease.splice(index, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	editClickHandler(data: { index: number | null; data: any }) {
		this.editIndex = data.index as number;
		const formData = data.data as PatientChronicDiseaseFormModel;
		this.patientChronicDiseaseForm.patchValue(formData);
	}

	validatorConfig: validatorFnType<FormGroup<PatientChronicDiseaseForm>> = () => ({
		group: this.patientChronicDiseaseForm,
		fields: ["title", "month", "year", "note"]
	});

	onYearSelection(year: { selectedYear: string; datePickerRef: MatDatepicker<any> }) {
		const formatToCurrentDate = getDateFromYear(year.selectedYear);
		const currentYear = getCurrentDateTime("YYYY");

		if (year.selectedYear === currentYear) {
			this.monthValidatorDate = formatToCurrentDate;
		} else {
			this.monthValidatorDate = null;
		}
	}
}
