import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { translateFullName } from "@shared/functions";
import {
	CertAndFormGroup,
	MedicalCertificateAcConditionedRequestForm
} from "@shared/models/forms/opd-certificate-and-form.form";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Component({
	selector: "app-medical-certificate-ac-environment",
	templateUrl: "./medical-certificate-ac-environment.component.html",
	styleUrls: ["./medical-certificate-ac-environment.component.scss"]
})
export class MedicalCertificateAcEnvironmentComponent extends BaseComponent implements OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup<MedicalCertificateAcConditionedRequestForm>>;
	@Input() currentPatientVisit: VisitViewModel;
	@Input() currentPatientAdmission: IPDDoctorPatientListViewModel | null;
	@Input() languageValue: any;
	cbcAbnormalOptions: IRadio[] = [
		{ value: 1, label: "Normal" },
		{ value: 0, label: "Abnormal" }
	];

	constructor(private formBuilder: FormBuilder, private t: TranslocoService) {
		super();
	}

	ngOnInit(): void {
		const form = this.certAndFormGroup.controls.certAndForm.getRawValue();
		if (!form?.id) this.initializeForm();
	}

	get form() {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<MedicalCertificateAcConditionedRequestForm>;
	}

	get isViewMode() {
		return this.certAndFormGroup.getRawValue().certAndLangSelector.certAndFormMode === "view";
	}

	initializeForm() {
		const doctor_name = translateFullName(this.currentPatientVisit?.doctor, "en");
		const doctor_name_local = translateFullName(this.currentPatientVisit?.doctor, "th") ?? doctor_name;
		const patient_name = translateFullName(this.currentPatientVisit.patientData, "en");
		const patient_name_local = translateFullName(this.currentPatientVisit.patientData, "th") ?? patient_name;
		// this.certAndFormGroup.controls.certAndForm.patchValue()
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group(
			new MedicalCertificateAcConditionedRequestForm()
		);
		this.certAndFormGroup.controls.certAndForm.patchValue({
			visit_uuid: this.currentPatientVisit.visitIdUlid, // visit_number: this.currentPatientVisit.visitId,
			patient_name: patient_name,
			patient_name_local: patient_name_local,
			patient_uuid: this.currentPatientVisit.patientIdUlid,
			doctor_name: doctor_name,
			doctor_name_local: doctor_name_local,
			doctor_uuid: this.currentPatientVisit?.doctor?.idUlid,
			professional_number: this.currentPatientVisit?.doctor?.professionalNo,
			certificate_name: this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value as number,
			admission_id: this.currentPatientAdmission?.id,
			admission_number: this.currentPatientAdmission?.an
		});
	}
}
