import { Component, Input, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { translateFullName } from "@shared/functions/translation.functions";
import { CertAndFormGroup, ProstheticCertificatesRequestForm } from "@shared/models/forms/opd-certificate-and-form.form";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-certificate-medicine-and-organ",
	templateUrl: "./certificate-medicine-and-organ.component.html",
	styleUrls: ["./certificate-medicine-and-organ.component.scss"]
})
export class CertificateMedicineAndOrganComponent extends BaseComponent implements OnInit{
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Input() languageValue: any;
	@Input() currentPatientVisit: VisitViewModel;
	@Input() currentPatientAdmission: IPDDoctorPatientListViewModel | null;

  public languageId: any;
	public isOtherNoteDisabled: boolean = true;

  constructor(
    private formBuilder: FormBuilder,
  ) {
		super();
	}
  ngOnInit() {
		if (!this.certAndFormGroup.controls.certAndForm.controls["id"]?.value) {
      this.initializeForm();
      this.onPatchInitialValue();
    } else{
      if(this.prostheticCertificateRequestForm.value.other_required === 1) {this.isOtherNoteDisabled = false;}
    }
	}

  ngOnChanges(changes: SimpleChanges): void {
		if(changes?.['languageValue'].currentValue.value !== 'EN'){
			this.languageValue = 'TH'
		} else{
			this.languageValue = 'EN'
		}
	}

  public onPatchInitialValue() {

    const patient_name = translateFullName(this.currentPatientVisit.patientData, "en");
    const patient_name_local = translateFullName(this.currentPatientVisit.patientData, "th") ?? patient_name;
    const doctor_name = translateFullName(this.currentPatientVisit.doctor, "en");
    const doctor_name_local = translateFullName(this.currentPatientVisit.doctor, "th") ?? doctor_name;

		this.prostheticCertificateRequestForm.patchValue({
			patient_id: this.currentPatientVisit.patientId,
			patient_name: patient_name,
			patient_name_local: patient_name_local,
			visit_uuid: this.currentPatientVisit.visitIdUlid,
			visit_number: this.currentPatientVisit.visitId,
			doctor_name: doctor_name,
			doctor_name_local: doctor_name_local,
			professional_number: this.currentPatientVisit?.doctor?.professionalNo,
			certificate_name: this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value,
			admission_id: this.currentPatientAdmission?.id,
			admission_number: this.currentPatientAdmission?.an
		});
	}

  get prostheticCertificateRequestForm(): FormGroup<ProstheticCertificatesRequestForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<ProstheticCertificatesRequestForm>;
	}

  initializeForm() {
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<ProstheticCertificatesRequestForm>(
			new ProstheticCertificatesRequestForm()
		);
		this.languageId = this.certAndFormGroup.controls.certAndLangSelector.controls.languageId.value;
		this.languageValue = this.certAndFormGroup.controls.certAndLangSelector.controls.languageValue.value;
	}

  get DoctorNameFormControl(): any {
		if (this.languageValue === "EN") {
			return this.prostheticCertificateRequestForm.controls.doctor_name;
		}
		return this.prostheticCertificateRequestForm.controls.doctor_name_local;
	}

	get DiagnosisDiseaseFormControl(): any {
		if (this.languageValue === "EN") {
			return this.prostheticCertificateRequestForm.controls.diagnosis_disease;
		}
		return this.prostheticCertificateRequestForm.controls.diagnosis_disease_local;
	}

  get PatientNameFormControl(): any {
		if (this.languageValue === "EN") {
			return this.prostheticCertificateRequestForm.controls.patient_name;
		}
		return this.prostheticCertificateRequestForm.controls.patient_name_local;
	}

  get isViewMode(): boolean {
		return this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormMode.value === "view";
	}

  get serviceAreaAFormControl(): any {
		if (this.languageValue === "EN") {
			return this.prostheticCertificateRequestForm.controls.service_area_a;
		}
		return this.prostheticCertificateRequestForm.controls.service_area_alocal;
	}

  get serviceAreaBFormControl(): any {
		if (this.languageValue === "EN") {
			return this.prostheticCertificateRequestForm.controls.service_area_b;
		}
		return this.prostheticCertificateRequestForm.controls.service_area_blocal;
	}

  get serviceAreaCFormControl(): any {
		if (this.languageValue === "EN") {
			return this.prostheticCertificateRequestForm.controls.service_area_c;
		}
		return this.prostheticCertificateRequestForm.controls.service_area_clocal;
	}

  get serviceAreaDFormControl(): any {
		if (this.languageValue === "EN") {
			return this.prostheticCertificateRequestForm.controls.service_area_d;
		}
		return this.prostheticCertificateRequestForm.controls.service_area_dlocal;
	}

  get otherDetailsFormControl(): any {
	if (this.languageValue === "EN") {
		return this.prostheticCertificateRequestForm.controls.other_details;
	}
	return this.prostheticCertificateRequestForm.controls.other_details_local;
  }
}
