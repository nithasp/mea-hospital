import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { translateFullName } from "@shared/functions";
import { formatDateTime, getCurrentDateTime, getCurrentLocalTime, parseDate } from "@shared/functions/date.functions";
import { CertAndFormGroup, MedicalCertificateRequestForm } from "@shared/models/forms/opd-certificate-and-form.form";
import { IDateRange } from "@shared/models/interfaces/base/IBase";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-medical-certificate-mea-form",
	templateUrl: "./medical-certificate-mea-form.component.html",
	styleUrls: ["./medical-certificate-mea-form.component.scss"]
})
export class MedicalCertificateMeaFormComponent extends BaseComponent implements OnChanges, OnInit {
	//@Input() formModeTypes: { view: string; add: string; edit: string };
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Input() languageValue: any;
	@Input() currentPatientVisit: VisitViewModel;
	@Input() currentPatientAdmission: IPDDoctorPatientListViewModel | null;

	public currentDate = getCurrentDateTime();
	public todayTime = getCurrentLocalTime("HH:mm");
	public languageId: any;
	public isAdmitCheckBoxFieldDisabled: boolean = true;
	public isExaminationCheckBoxFieldDisabled: boolean = true;
	public isTakeCheckBoxFieldDisabled: boolean = true;
	public isOtherCheckBoxFieldDisabled: boolean = true;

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

	ngOnInit() {
		if (!this.certAndFormGroup.controls.certAndForm.controls["id"]?.value) {
      this.initializeForm();
      this.onPatchInitialValue();
    } else{
      if(this.medicalCertificateRequestForm.value.admitted === 1) {this.isAdmitCheckBoxFieldDisabled = false;}
      if(this.medicalCertificateRequestForm.value.examination_service === 1) {this.isExaminationCheckBoxFieldDisabled = false;}
      if(this.medicalCertificateRequestForm.value.break_details === 1){ this.isTakeCheckBoxFieldDisabled = false;}
      if(this.medicalCertificateRequestForm.value.other === 1) {this.isOtherCheckBoxFieldDisabled = false;}
    }
	}

  get minTime(): string {
    return this.medicalCertificateRequestForm.controls.id.value ? (this.medicalCertificateRequestForm.controls.time.value ?? this.todayTime) : this.todayTime;
  }

	public onPatchInitialValue() {
    const doctor_name = translateFullName(this.currentPatientVisit.doctor, "en");
    const doctor_name_local = translateFullName(this.currentPatientVisit.doctor, "th") ?? doctor_name;
    const patient_name = translateFullName(this.currentPatientVisit.patientData, "en");
    const patient_name_local = translateFullName(this.currentPatientVisit.patientData, "th") ?? patient_name;
		this.medicalCertificateRequestForm.patchValue({
			patient_id: this.currentPatientVisit.patientId,
      patient_name: patient_name,
			patient_name_local: patient_name_local,
			visit_uuid: this.currentPatientVisit.visitIdUlid,
			visit_number: this.currentPatientVisit.visitId,
			date_of_writing: this.currentDate,
			visit_date: parseDate(this.currentPatientVisit?.startDateTime,'DD-MM-YYYY HH:mm','DD-MM-YYYY'),
			doctor_name: doctor_name,
			doctor_name_local: doctor_name_local,
			professional_number: this.currentPatientVisit?.doctor?.professionalNo,
			certificate_name: this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value,
			admission_id: this.currentPatientAdmission?.id,
			admission_number: this.currentPatientAdmission?.an
		});
	}

	handleCheckbox(event: any, fieldName: string) {
		switch (fieldName) {
			case "admitted_to_the_hospital":
				this.isAdmitCheckBoxFieldDisabled = event ? false : true;
				this.medicalCertificateRequestForm.controls.admitted.setValue(event ? 1 : null);
				break;
			case "should_take_a_break":
				this.isTakeCheckBoxFieldDisabled = event ? false : true;
				this.medicalCertificateRequestForm.controls.break_details.setValue(event ? 1 : null);
				break;
			case "receive_medical_examination_services":
				this.isExaminationCheckBoxFieldDisabled = event ? false : true;
				this.medicalCertificateRequestForm.controls.examination_service.setValue(event ? 1 : null);
				break;
			case "others":
				this.isOtherCheckBoxFieldDisabled = event ? false : true;
				this.medicalCertificateRequestForm.controls.other.setValue(event ? 1 : null);
				break;
			default:
				break;
		}
	}

  get examinationMinDate(): string | null {
    return this.medicalCertificateRequestForm.controls.id.value ? this.medicalCertificateRequestForm.controls.examination_service_date.value : getCurrentDateTime("YYYY-MM-DD");
  }

	get medicalCertificateRequestForm(): FormGroup<MedicalCertificateRequestForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<MedicalCertificateRequestForm>;
	}

	get DoctorNameformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateRequestForm.controls.doctor_name;
		}
		return this.medicalCertificateRequestForm.controls.doctor_name_local;
	}

	get DiagnosisDiseaseFormControl(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateRequestForm.controls.diagnosis_disease;
		}
		return this.medicalCertificateRequestForm.controls.diagnosis_disease_local;
	}

	get surgeryDetailsFormControl(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateRequestForm.controls.surgery_details;
		}
		return this.medicalCertificateRequestForm.controls.surgery_details_local;
	}

	get otherFormControl(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateRequestForm.controls.other_details;
		}else{
			return this.medicalCertificateRequestForm.controls.other_details_local;
		}
	}

	get isViewMode(): boolean {
		return this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormMode.value === "view";
	}

	initializeForm() {
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<MedicalCertificateRequestForm>(
			new MedicalCertificateRequestForm()
		);
		this.languageId = this.certAndFormGroup.controls.certAndLangSelector.controls.languageId.value;
		this.languageValue = this.certAndFormGroup.controls.certAndLangSelector.controls.languageValue.value;
	}

	onAdmittedDateRangeSelected(selectedRange: IDateRange, val: boolean) {
		if (val) {
			this.medicalCertificateRequestForm.controls.admitted_from.setValue(selectedRange.begin);
			this.medicalCertificateRequestForm.controls.admitted_to.setValue(selectedRange.end);
		} else {
			this.medicalCertificateRequestForm.controls.break_from.setValue(null);
			this.medicalCertificateRequestForm.controls.break_to.setValue(null);
		}
	}

	onTakeDateRangeSelected(selectedRange: IDateRange, val: boolean) {
		if (val) {
			this.medicalCertificateRequestForm.controls.break_from.setValue(selectedRange.begin);
			this.medicalCertificateRequestForm.controls.break_to.setValue(selectedRange.end);
		} else {
			this.medicalCertificateRequestForm.controls.break_from.setValue(null);
			this.medicalCertificateRequestForm.controls.break_to.setValue(null);
		}
	}

	public formatDate(date: any, format: string) {
		return formatDateTime(date, format);
	}
}
