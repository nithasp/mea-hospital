import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { translateFullName } from "@shared/functions";
import { CertAndFormGroup, PhysicalTherapyCertificateForm } from "@shared/models/forms/opd-certificate-and-form.form";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-physical-therapy-certificate",
	templateUrl: "./physical-therapy-certificate.component.html",
	styleUrls: ["./physical-therapy-certificate.component.scss"]
})
export class PhysicalTherapyCertificateComponent extends BaseComponent implements OnChanges,OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Input() physicalTherapistData: PhysicalTherapyCertificateForm;
	@Input() languageValue: any;
	@Input() currentPatientVisit: VisitViewModel;
	@Input() currentPatientAdmission: IPDDoctorPatientListViewModel | null;

	public languageId: any;
	//public languageValue: any;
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

	public setPatchInitialValue() {
    const patient_name = translateFullName(this.currentPatientVisit.patientData, "en");
    const patient_name_local = translateFullName(this.currentPatientVisit.patientData, "th") ?? patient_name;
    const doctor_name = translateFullName(this.currentPatientVisit.doctor, "en");
    const doctor_name_local = translateFullName(this.currentPatientVisit.doctor, "th") ?? doctor_name;
		this.physicalTherapyCertificateForm.patchValue({
			patient_id: this.currentPatientVisit.patientId,
			license_number: this.currentPatientVisit?.doctor?.professionalNo,
			doctor_name: doctor_name,
			doctor_name_local: doctor_name_local,
      patient_name: patient_name,
			patient_name_local: patient_name_local,
			visit_uuid: this.currentPatientVisit.visitIdUlid,
			visit_number: this.currentPatientVisit.visitId,
			certificate_name: this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value,
			admission_id: this.currentPatientAdmission?.id,
			admission_number: this.currentPatientAdmission?.an
		});
	}

	get physicalTherapyCertificateForm(): FormGroup<PhysicalTherapyCertificateForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<PhysicalTherapyCertificateForm>;
	}

	get DoctorNameformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.physicalTherapyCertificateForm.controls.doctor_name;
		}
		return this.physicalTherapyCertificateForm.controls.doctor_name_local;
	}

	get patientNameformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.physicalTherapyCertificateForm.controls.patient_name;
		}
		return this.physicalTherapyCertificateForm.controls.patient_name_local;
	}

	get medicalHistoryAndPhysicalExaminationFormControl(): any {
		if (this.languageValue === "EN") {
			return this.physicalTherapyCertificateForm.controls.medical_history_and_physical_examination;
		}
		return this.physicalTherapyCertificateForm.controls.medical_history_and_physical_examination_local;
	}

	get physicalTherapyDiagnosisFormControl(): any {
		if (this.languageValue === "EN") {
			return this.physicalTherapyCertificateForm.controls.physical_therapy_diagnosis;
		}
		return this.physicalTherapyCertificateForm.controls.physical_therapy_diagnosis_local;
	}

	get physicalRehabilitationFormControl(): any {
		if (this.languageValue === "EN") {
			return this.physicalTherapyCertificateForm.controls.physical_rehabilitation;
		}
		return this.physicalTherapyCertificateForm.controls.physical_rehabilitation_local;
	}

	get isViewMode(): boolean {
		return this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormMode.value === "view";
	}

	initializeForm() {
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<PhysicalTherapyCertificateForm>(
			new PhysicalTherapyCertificateForm()
		);
		this.languageId = this.certAndFormGroup.controls.certAndLangSelector.controls.languageId;
		this.languageValue = this.certAndFormGroup.controls.certAndLangSelector.controls.languageValue.value;
	}

	onDateFromSelected(selectedRange: any, val: boolean){
		if (val) {

		} else {

		}
	}

	onDateToSelected(selectedRange: any, val: boolean){

	}
}
