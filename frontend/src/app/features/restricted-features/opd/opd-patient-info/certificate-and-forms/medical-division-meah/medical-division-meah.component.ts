import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { translateFullName } from "@shared/functions";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { CertAndFormGroup, MedicalDivisinMeahForm } from "@shared/models/forms/opd-certificate-and-form.form";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-medical-division-meah",
	templateUrl: "./medical-division-meah.component.html",
	styleUrls: ["./medical-division-meah.component.scss"]
})
export class MedicalDivisionMeahComponent extends BaseComponent implements OnChanges,OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Input() languageValue: any;
	@Input() currentPatientVisit: VisitViewModel;
	@Input() currentPatientAdmission: IPDDoctorPatientListViewModel | null;

	public currentDate = getCurrentDateTime();

	constructor(
    private formBuilder: FormBuilder,
  ) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if(changes?.['languageValue'].currentValue.value !== 'EN'){
			this.languageValue = 'TH'
		} else{
			this.languageValue = 'EN'
		}
	}

	ngOnInit(): void {
    if (!this.certAndFormGroup.controls.certAndForm.controls["id"]?.value) {
      this.initializeForm();
      this.setPatchInitialValue();
    }
	}

  get isViewMode(): boolean {
		return this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormMode.value === "view";
	}

	public setPatchInitialValue() {
    const patient_name = translateFullName(this.currentPatientVisit.patientData, "en");
    const patient_name_local = translateFullName(this.currentPatientVisit.patientData, "th") ?? patient_name;

    const doctor_name = translateFullName(this.currentPatientVisit.doctor, "en");
    const doctor_name_local = translateFullName(this.currentPatientVisit.doctor, "th") ?? doctor_name;

		this.medicalDivisionMeahFormGroup.patchValue({
			patient_name: patient_name,
			patient_name_local: patient_name_local,
      identification_number: this.currentPatientVisit.citizenId,
			doctor_name: doctor_name,
			doctor_name_local: doctor_name_local,
			license_number: this.currentPatientVisit?.doctor?.professionalNo,
			visit_uuid: this.currentPatientVisit.visitIdUlid,
			visit_number: this.currentPatientVisit.visitId,
			certificate_date: this.currentDate,
			certificate_name: this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value,
			admission_id: this.currentPatientAdmission?.id,
			admission_number: this.currentPatientAdmission?.an
		});
	}

	get medicalDivisionMeahFormGroup(): FormGroup<MedicalDivisinMeahForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<MedicalDivisinMeahForm>;
	}

	get sickDiseaseFormControl(): any {
		if (this.languageValue === "EN") {
			return this.medicalDivisionMeahFormGroup.controls.diagnosis_disease;
		}
		return this.medicalDivisionMeahFormGroup.controls.diagnosis_disease_local;
	}

	get remarkFormControl(): any {
		if (this.languageValue === "EN") {
			return this.medicalDivisionMeahFormGroup.controls.remark;
		}
		return this.medicalDivisionMeahFormGroup.controls.remark_local;
	}

	get patientFormControl(): any {
		if (this.languageValue === "EN") {
			return this.medicalDivisionMeahFormGroup.controls.patient_name;
		}
		return this.medicalDivisionMeahFormGroup.controls.patient_name_local;
	}

	get doctorFormControl(): any {
		if (this.languageValue === "EN") {
			return this.medicalDivisionMeahFormGroup.controls.doctor_name;
		}
		return this.medicalDivisionMeahFormGroup.controls.doctor_name_local;
	}

  get breakFromMinDate(): string | null {
    return this.medicalDivisionMeahFormGroup.controls.id.value ? this.medicalDivisionMeahFormGroup.controls.break_from.value : getCurrentDateTime("YYYY-MM-DD");
  }

	initializeForm() {
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<MedicalDivisinMeahForm>(
			new MedicalDivisinMeahForm()
		);
	}
}
