import { forkJoin } from "rxjs";

import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { getCurrentDateTime, getDateDiff } from "@shared/functions/date.functions";
import { translateFullName } from "@shared/functions/translation.functions";
import { CertAndFormGroup, ReferralForm } from "@shared/models/forms/opd-certificate-and-form.form";
import { AddressViewModel } from "@shared/models/view/address.view";
import {
	ChiefComplaintViewModel,
	PatientExaminationDiagnosisViewModel
} from "@shared/models/view/chief-complaint.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientCertificateAndFormsWrapperService } from "@shared/services/local-services/wrapper/patient-certificate-and-forms-wrapper.service";

@Component({
	selector: "app-opd-referral-form",
	templateUrl: "./opd-referral-form.component.html",
	styleUrls: ["./opd-referral-form.component.scss"]
})
export class OpdReferralFormComponent extends BaseComponent implements OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Output() addCertificateAndFormSection = new EventEmitter<void>();
	currentPatientVisit: VisitViewModel;
	currentDate = getCurrentDateTime();
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	patientCcPi: ChiefComplaintViewModel;
	patientExAndDia: PatientExaminationDiagnosisViewModel;
	addressView: AddressViewModel | null = null;

	constructor(
    private formBuilder: FormBuilder, 
    private patientCertificateAndFormWrapperService: PatientCertificateAndFormsWrapperService,
    private opdRequestStateService: OPDRequestStateService,) {
		super();
	}

	ngOnInit() {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if (res) {
        this.currentPatientVisit = res;
      }
    });
		this.initializeForm();
		this.getPatientVitalsCCPIAndExamination();
	}

	get opdReferralForm(): FormGroup<ReferralForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<ReferralForm>;
	}

	initializeForm() {
		this.selectAddress();
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<ReferralForm>(new ReferralForm());
		this.updateFormGroup();
		this.updateFormGroupOnValueChanges();
		this.setDoctor();
		this.patchData();
	}

	private getPatientVitalsCCPIAndExamination() {
		const obs$ = [this.patientCertificateAndFormWrapperService.getChiefComplaintAndPresentIllness(this.currentPatientVisit.visitIdUlid)];
		forkJoin(obs$)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response.length) {
						this.patientCcPi = (response[0] as ChiefComplaintViewModel) || null;
						this.patchCcPIAndExamination();
					}
				}
			});
	}

	private patchCcPIAndExamination() {
		this.opdReferralForm.patchValue({
			chiefComplaint: this.patientCcPi.chiefComplaint || null,
			presentHistory: this.patientCcPi.presentIllness || null
		});
	}

	private patchData() {
		this.opdReferralForm.patchValue({
			department: this.currentPatientVisit.deptName,
			instituteName: this.currentPatientVisit.institutionName,
			contactNumber:
				this.currentPatientVisit?.contactPersonDetails &&
				this.currentPatientVisit.contactPersonDetails?.contactNumbers?.length
					? this.currentPatientVisit.contactPersonDetails.contactNumbers[0].phoneNumber
					: null,
			patientName: translateFullName(this.currentPatientVisit.patientData),
			passportId: this.currentPatientVisit.passportId || null,
			gender: this.currentPatientVisit.gender,
			age: this.currentPatientVisit.dob ? getDateDiff(this.currentPatientVisit.dob).year : null
		});
	}

	updateFormGroup() {
		this.certAndFormGroup.updateValueAndValidity();
	}

	updateFormGroupOnValueChanges() {
		this.opdReferralForm.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			this.updateFormGroup();
		});
	}

	onAddNewSection() {
		this.addCertificateAndFormSection.emit();
	}

	private setDoctor() {
		if (this.currentPatientVisit && this.currentPatientVisit.doctor) {
			this.opdReferralForm.controls.doctorSign.controls.signatureOwnerIdUlid.patchValue(
				this.currentPatientVisit.doctor.idUlid
			);
		}
	}

	private selectAddress() {
		if (
			this.currentPatientVisit?.patientData &&
			this.currentPatientVisit.patientData.addresses &&
			this.currentPatientVisit.patientData.addresses?.length
		) {
			this.addressView =
				this.currentPatientVisit.patientData.addresses.find(item => item.isPrimaryAddress) ||
				this.currentPatientVisit.patientData.addresses[0];
		}
	}
}
