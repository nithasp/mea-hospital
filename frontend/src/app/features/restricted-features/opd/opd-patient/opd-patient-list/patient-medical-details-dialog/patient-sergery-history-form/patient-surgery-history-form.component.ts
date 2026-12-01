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
	PatientSurgeryHistoryForm,
	PatientSurgeryHistoryFormModel
} from "@shared/models/forms/patient-surgery-history.form";
import { PatientSurgeryHistoryPayload } from "@shared/models/payload/patient-surgery-history.payload";
import { PatientSurgeryHistoryView } from "@shared/models/view/patient-surgery-history-view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-patient-surgery-history-form",
	templateUrl: "./patient-surgery-history-form.component.html",
	styleUrls: ["./patient-surgery-history-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientSurgeryHistoryFormComponent extends BaseComponent implements OnInit {
	@Input() showAddMoreOption = true;
	@Input() isEditMode = false;
	@Input() addedAllergy: PatientSurgeryHistoryView[] | undefined = [];
	@Input() patientId: string;
	isLoading: boolean = false;
	editIndex: number;
	patientSurgeryHistoryForm: FormGroup<PatientSurgeryHistoryForm>;
	todayDate = getCurrentDateTime();
	locallyAddedSurgeryHistory: PatientSurgeryHistoryFormModel[] = [];
	locallyDeletedSurgeryHistory: string[] = [];
	monthValidatorDate = getCurrentDateTime() || null;
	options: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "Lorem ipsum dolor sit amet consectetur, adipisicing elit Eaque libero",
			data: null
		},
		{
			id: 2,
			value: "test 2",
			data: null
		},
		{
			id: 3,
			value: "test 3",
			data: null
		}
	];

	constructor(
		private formBuilder: FormBuilder,
		private utilityService: UtilityService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.initForm();
		this.getSurgeryHistory();
	}

	initForm() {
		this.patientSurgeryHistoryForm = this.formBuilder.group(new PatientSurgeryHistoryForm());
	}

	getSurgeryHistory() {
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getSurgeryHistory(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response.items?.length) return;
					response.items.map(item => {
						this.locallyAddedSurgeryHistory.push(PatientSurgeryHistoryFormModel.mapFromViewModel(item));
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addNewForm(isEditMode?: boolean) {
		this.patientSurgeryHistoryForm.markAllAsTouched();
		this.patientSurgeryHistoryForm.updateValueAndValidity();
		if (this.patientSurgeryHistoryForm.invalid) {
			return;
		}
		const formValue = this.patientSurgeryHistoryForm.value as PatientSurgeryHistoryFormModel;
		formValue.year = formValue.year && formatDate(formValue.year as string, "YYYY");
		if (isEditMode) {
			this.locallyAddedSurgeryHistory.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedSurgeryHistory.push(formValue);
		}
		this.resetForm();
	}

	onSubmitHandler(): Observable<boolean> {
		const payload = PatientSurgeryHistoryPayload.mapFromFormModel(
			this.locallyAddedSurgeryHistory,
			this.locallyDeletedSurgeryHistory
		);

		return this.patientHealthStatusWrapperService
			.addPatientSurgeryHistory(this.patientId, payload)
			.pipe(this.pickFirstOrUntil());
	}

	resetForm() {
		this.editIndex = -1;
		this.patientSurgeryHistoryForm.reset();
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedSurgeryHistory[index].idInt) {
			this.locallyDeletedSurgeryHistory.push(this.locallyAddedSurgeryHistory[index].idInt as string);
		}
		this.locallyAddedSurgeryHistory.splice(index, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	editClickHandler(data: { index: number | null; data: any }) {
		this.editIndex = data.index as number;
		const formData = data.data as PatientSurgeryHistoryFormModel;
		this.patientSurgeryHistoryForm.patchValue(formData);
	}

	validatorConfig: validatorFnType<FormGroup<PatientSurgeryHistoryForm>> = () => ({
		group: this.patientSurgeryHistoryForm,
		fields: ["procedure", "month", "year"]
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
