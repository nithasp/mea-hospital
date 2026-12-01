import moment from "moment";

import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { translateFullName } from "@shared/functions";
import {
	CertAndFormGroup,
	MedicalCertificateDriverLicenseForm
} from "@shared/models/forms/opd-certificate-and-form.form";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";

@Component({
	selector: "app-driver-license-certificate",
	templateUrl: "./driver-license-certificate.component.html",
	styleUrls: ["./driver-license-certificate.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class DriverLicenseCertificateComponent extends BaseComponent implements OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup<MedicalCertificateDriverLicenseForm>>;
	@Input() currentPatientVisit: VisitViewModel;
	@Input() currentPatientAdmission: IPDDoctorPatientListViewModel | null;

	chronicRadio: IRadio[] = [];
	accidentRadio: IRadio[] = [];
	generalPhysicalConditionRadio: IRadio[] = [];
	epilepsyRadio: IRadio[] = [];

	conditionOptions: IRadio[] = [];

	constructor(private formBuilder: FormBuilder, private t: TranslocoService) {
		super();
	}

	get isViewMode() {
		return this.certAndFormGroup.getRawValue().certAndLangSelector.certAndFormMode === "view";
	}

	ngOnInit(): void {
		this.initRadio();
		const form = this.certAndFormGroup.controls.certAndForm.getRawValue();
		if (!form?.id) this.initializeForm();

		if (form?.chronic_disease) {
			this.chronicRadio[0].checked = false;
			this.chronicRadio[1].checked = true;
		}

		if (form?.accident_and_surgery) {
			this.accidentRadio[0].checked = false;
			this.accidentRadio[1].checked = true;
		}

		if (form?.general_physical_condition) {
			this.generalPhysicalConditionRadio[0].checked = false;
			this.generalPhysicalConditionRadio[1].checked = true;
		}

		if (form?.epilepsy) {
			this.epilepsyRadio[0].checked = false;
			this.epilepsyRadio[1].checked = true;
		}

		if (form?.general_physical_condition) {
			this.conditionOptions[0].checked = false;
			this.conditionOptions[1].checked = true;
		}
	}

	initRadio() {
		const defaultRadio: IRadio[] = [
			{
				label$: this.t.selectTranslate("dont_have", {}, "opd"),
				value: 0
			},
			{ label$: this.t.selectTranslate("have", {}, "opd"), value: 1 }
		];
		this.chronicRadio = defaultRadio;
		this.accidentRadio = defaultRadio;
		this.generalPhysicalConditionRadio = defaultRadio;
		this.epilepsyRadio = defaultRadio;

		this.conditionOptions = [
			{
				label$: this.t.selectTranslate("normal", {}, "opd"),
				value: 0
			},
			{ label$: this.t.selectTranslate("abnormal", {}, "opd"), value: 1 }
		];
	}

	initializeForm() {
		const doctor_name = translateFullName(this.currentPatientVisit?.doctor, "en");
		const doctor_name_local = translateFullName(this.currentPatientVisit?.doctor, "th") ?? doctor_name;
		const patient_name = translateFullName(this.currentPatientVisit.patientData, "en");
		const patient_name_local = translateFullName(this.currentPatientVisit.patientData, "th") ?? patient_name;

		// this.certAndFormGroup.controls.certAndForm.patchValue()
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group(new MedicalCertificateDriverLicenseForm());
		this.certAndFormGroup.controls.certAndForm.patchValue({
			visit_uuid: this.currentPatientVisit.visitIdUlid, // visit_number: this.currentPatientVisit.visitId,
			patient_name: patient_name,
			patient_name_local: patient_name_local,
			patient_uuid: this.currentPatientVisit.patientIdUlid,
			doctor_name: doctor_name,
			doctor_name_local: doctor_name_local,
			doctor_uuid: this.currentPatientVisit?.doctor?.idUlid,
			professional_number: this.currentPatientVisit?.doctor?.professionalNo,
			visit_date: this.currentPatientVisit.date,
			on_current_date: moment().format(),
			certificate_name: this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value as number,
			admission_id: this.currentPatientAdmission?.id,
			admission_number: this.currentPatientAdmission?.an
		});
	}

	get form() {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<MedicalCertificateDriverLicenseForm>;
	}
}
