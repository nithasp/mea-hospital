import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { getCurrentDateTime, translateFullName } from "@shared/functions";
import {
	CertAndFormGroup,
	MedicalCertificateRequestFiveForm
} from "@shared/models/forms/opd-certificate-and-form.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Component({
	selector: "app-medical-certificate-five",
	templateUrl: "./medical-certificate-five.component.html",
	styleUrls: ["./medical-certificate-five.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class MedicalCertificateFiveComponent extends BaseComponent implements OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Input() currentPatientVisit: VisitViewModel;
	@Input() currentPatientAdmission: IPDDoctorPatientListViewModel | null;
	public languageId: any;
	public vitalResponses: any;
	public currentDate = getCurrentDateTime();
	healthHistoryStatus: Array<IRadio> = [
		{ value: false, label$: this.translocoService.selectTranslate("dont_have", {}, "opd") },
		{ value: true, label$: this.translocoService.selectTranslate("have", {}, "opd") }
	];

	constructor(
		private formBuilder: FormBuilder,
		private opdWrapperService: OpdWrapperService,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit(): void {
		if (!this.certAndFormGroup.controls.certAndForm.controls["id"]?.value) {
			this.initializeForm();
			this.onPatchInitialValue();
			this.getVitalData();
		}
	}

	public doctorList = (pageConfig: ICommonFilters, search: string) => {
		const doctorId = this.currentPatientVisit?.doctor?.idUlid;
		pageConfig.q.selectedIdOnTop = doctorId ? [doctorId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		return this.staffWrapperService.getAllDoctorListForAutocomplete(
			this.currentPatientVisit.msoIdUlid as string,
			pageConfig
		);
	};

	public getVitalData(): void {
		this.opdWrapperService
			.getExaminationNote(this.currentPatientVisit.visitIdUlid)
			.pipe
			// this.pickFirstOrUntil(),
			()
			.subscribe({
				next: response => {
					if (response) {
						this.vitalResponses = response?.vitals[response?.vitals.length - 1];
						this.medicalCertificateFiveRequestForm.patchValue({
							lasted_weight: this.vitalResponses?.weight,
							lasted_height: this.vitalResponses?.height,
							lasted_blood_pressure_systolic: this.vitalResponses?.bp_systolic,
							lasted_blood_pressure_diastolic: this.vitalResponses?.bp_diastolic,
							lasted_heart_rate: this.vitalResponses?.pr
						});
					}
				},
				error: err => {
					//this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				}
			});
	}

	handleCheckbox(event: any, fieldName: string) {
		switch (fieldName) {
			case "chronic":
				this.medicalCertificateFiveRequestForm.controls.chronic_disease_details.setValue("");
				this.medicalCertificateFiveRequestForm.controls.chronic_disease_details_local.setValue("");
				break;
			case "accident":
				this.medicalCertificateFiveRequestForm.controls.accident_and_surgery_details.setValue("");
				this.medicalCertificateFiveRequestForm.controls.accident_and_surgery_details_local.setValue("");
				break;
			case "medic_treatment":
				this.medicalCertificateFiveRequestForm.controls.hospitalization_details.setValue("");
				this.medicalCertificateFiveRequestForm.controls.hospitalization_details_local.setValue("");
				break;
			case "others":
				this.medicalCertificateFiveRequestForm.controls.other_medical_history_details.setValue("");
				this.medicalCertificateFiveRequestForm.controls.other_medical_history_details_local.setValue("");
				break;
			case "abnormal":
				this.medicalCertificateFiveRequestForm.controls.general_physical_condition_details.setValue("");
				this.medicalCertificateFiveRequestForm.controls.general_physical_condition_details_local.setValue("");
				break;
			default:
				break;
		}
	}

	onDoctorSelection(data: any) {
		this.medicalCertificateFiveRequestForm.controls.doctor_name.setValue(data.value);
		this.medicalCertificateFiveRequestForm.controls.doctor_name_local.setValue(data.thaiValue);
		this.medicalCertificateFiveRequestForm.controls.doctor_uuid.setValue(data?.id);
	}

	get medicalCertificateFiveRequestForm(): FormGroup<MedicalCertificateRequestFiveForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<MedicalCertificateRequestFiveForm>;
	}

	get chronicDetailsformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.chronic_disease_details;
		}
		return this.medicalCertificateFiveRequestForm.controls.chronic_disease_details_local;
	}

	get accidentSurgeryformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.accident_and_surgery_details;
		}
		return this.medicalCertificateFiveRequestForm.controls.accident_and_surgery_details_local;
	}

	get medicTreatmentformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.hospitalization_details;
		}
		return this.medicalCertificateFiveRequestForm.controls.hospitalization_details_local;
	}

	get otherformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.other_medical_history_details;
		}
		return this.medicalCertificateFiveRequestForm.controls.other_medical_history_details_local;
	}

	get examinationformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.examination_location;
		}
		return this.medicalCertificateFiveRequestForm.controls.examination_location_local;
	}

	get doctorNameformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.doctor_name;
		}
		return this.medicalCertificateFiveRequestForm.controls.doctor_name_local;
	}

	get patientNameformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.patient_name;
		}
		return this.medicalCertificateFiveRequestForm.controls.patient_name_local;
	}

	get generalConditionformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.general_physical_condition_details;
		}
		return this.medicalCertificateFiveRequestForm.controls.general_physical_condition_details_local;
	}

	get otherRemarkformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.other_remark;
		}
		return this.medicalCertificateFiveRequestForm.controls.other_remark_local;
	}

	get opinionsformcontrol(): any {
		if (this.languageValue === "EN") {
			return this.medicalCertificateFiveRequestForm.controls.doctor_opinion_and_advice_summary;
		}
		return this.medicalCertificateFiveRequestForm.controls.doctor_opinion_and_advice_summary_local;
	}

	get isViewMode(): boolean {
		return this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormMode.value === "view";
	}

	public onPatchInitialValue() {
		const doctor_name = translateFullName(this.currentPatientVisit?.doctor, "en");
		const doctor_name_local = translateFullName(this.currentPatientVisit?.doctor, "th") ?? doctor_name;
		const patient_name = translateFullName(this.currentPatientVisit.patientData, "en");
		const patient_name_local = translateFullName(this.currentPatientVisit.patientData, "th") ?? patient_name;

		this.medicalCertificateFiveRequestForm.patchValue({
			visit_uuid: this.currentPatientVisit.visitIdUlid,
			visit_number: this.currentPatientVisit.visitId,
			patient_name: patient_name,
			patient_name_local: patient_name_local,
			patient_uuid: this.currentPatientVisit.patientIdUlid,
			doctor_name: doctor_name,
			doctor_name_local: doctor_name_local,
			doctor_uuid: this.currentPatientVisit?.doctor?.idUlid,
			professional_number: this.currentPatientVisit?.doctor?.professionalNo,
			identification_card_number: this.currentPatientVisit.citizenId,
			on_patient_date: this.currentDate,
			on_doctor_date: this.currentDate,
			on_doctor_date2: this.currentDate,
			certificate_name: this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value,
			admission_id: this.currentPatientAdmission?.id,
			admission_number: this.currentPatientAdmission?.an
		});
	}

	initializeForm() {
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<MedicalCertificateRequestFiveForm>(
			new MedicalCertificateRequestFiveForm()
		);
		this.languageId = this.certAndFormGroup.controls.certAndLangSelector.controls.languageId.value;
	}

	get languageValue(): any {
		return this.certAndFormGroup.controls.certAndLangSelector.controls.languageValue.value;
	}
}
