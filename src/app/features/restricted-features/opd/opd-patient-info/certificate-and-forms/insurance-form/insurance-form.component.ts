import { forkJoin, map } from "rxjs";

import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { InsuranceFormReasonForClaimEnum, RelatedIllnessEnum } from "@shared/enums/opd-certificate-forms-type.enum";
import { PmdTypeEnum } from "@shared/enums/pmd-type.enum";
import { getCurrentDateTime, getDateDiff } from "@shared/functions/date.functions";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { translateFullName } from "@shared/functions/translation.functions";
import { CertAndFormGroup, InsuranceForm } from "@shared/models/forms/opd-certificate-and-form.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IHospitalRelatedIllnessForm } from "@shared/models/interfaces/http/IPatientCertificateAndForms";
import {
	ChiefComplaintViewModel,
	PatientExaminationDiagnosisViewModel
} from "@shared/models/view/chief-complaint.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { VitalsView } from "@shared/models/view/vitals.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientCertificateAndFormsWrapperService } from "@shared/services/local-services/wrapper/patient-certificate-and-forms-wrapper.service";

@Component({
	selector: "app-insurance-form",
	templateUrl: "./insurance-form.component.html",
	styleUrls: ["./insurance-form.component.scss"]
})
export class InsuranceFormComponent extends BaseComponent implements OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Output() addCertificateAndFormSection = new EventEmitter<void>();
	currentPatientVisit: VisitViewModel;
	currentDate = getCurrentDateTime();
	ageDisplayFormatEnum = AgeDisplayFormatEnum;

	radioSexTypes: Array<IRadio> = [];
	claimReasonTypes: Array<IRadio> = [];
	givingConsentType: Array<IRadio> = [];
	illnessTypes: Array<IMasterData> = [];
	patientVitals: VitalsView[];
	patientCcPi: ChiefComplaintViewModel;
	patientExAndDia: PatientExaminationDiagnosisViewModel;

	patientVitalTemp: string;
	patientVitalPR: string;
	patientVitalRR: string;
	patientVitalBP: string;

	claimReasonEnum = InsuranceFormReasonForClaimEnum;
	activeLang: string;
	selectedIllnessRelatedType: IHospitalRelatedIllnessForm[] = [];

	constructor(
		private formBuilder: FormBuilder,
    private patientCertificateAndFormWrapperService: PatientCertificateAndFormsWrapperService,
		private staffWrapperService: StaffWrapperService,
		private masterDataService: MasterDataService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
    private opdRequestStateService: OPDRequestStateService,
	) {
		super();
	}

	yesNoRadioOptions: IRadio[] = [
		{ value: true, label: "Yes", thaiLabel: "ได้" },
		{ value: false, label: "No", thaiLabel: "ไม่ได้" }
	];

	relatedIllnessTypes = [
		{ id: 1, label: "Pregnancy / Childbirth /Infertility /Caesarean section / Miscarriage" },
		{ id: 2, label: "Nervous / Mental / Emotional / Seeping disorder" },
		{ id: 3, label: "Cosmetic reason / Dental care / Refractive errors correction" },
		{ id: 4, label: "An accident" },
		{ id: 5, label: "Congenital / Hereditary disease" },
		{ id: 6, label: "Influnce of Drugs / Alohol" },
		{ id: 7, label: "AIDS" }
	];

	relatedIllnessEnum = RelatedIllnessEnum;

	ngOnInit() {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if (res) {
        this.currentPatientVisit = res;
      }
    });
    
		this.initializeForm();
		this.getInsuranceFormEnums();
		this.getPatientVitalsCCPIAndExamination();
	}

	get insuranceForm(): FormGroup<InsuranceForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<InsuranceForm>;
	}

	initializeForm() {
		this.activeLang = this.translocoService.getActiveLang();
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<InsuranceForm>(new InsuranceForm());
		this.updateFormGroup();
		this.updateFormGroupOnValueChanges();
		this.patchVisitData();
		this.onLanguageChanges();
		this.setOpdManageDefault();
		this.setIsOtherDoctor();
	}

	private getInsuranceFormEnums() {
		const obs$ = [
			this.masterDataService.getMasterTypes(MasterDataEnum.GENDER),
			this.masterDataService.getMasterTypes(MasterDataEnum.CLAIM_REASON),
			this.masterDataService.getMasterTypes(MasterDataEnum.GIVING_CONSENT_AS),
			this.masterDataService.getMasterTypes(MasterDataEnum.ILLNESS)
		];
		forkJoin(obs$)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.radioSexTypes = response[0].items.map(type => getRadioButtonInfoFromMasterData(type));
					this.claimReasonTypes = response[1].items.map(type => getRadioButtonInfoFromMasterData(type));
					this.givingConsentType = response[2].items.map(type => getRadioButtonInfoFromMasterData(type));
					this.illnessTypes = response[3].items;
					this.setDefaultClaimReason();
					this.setDefaultiGivingContsent();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setDefaultClaimReason() {
		this.insuranceForm.controls.reasonForClaim.patchValue(this.claimReasonTypes[0].value);
		this.insuranceForm.controls.reasonForClaimValue.patchValue(this.claimReasonTypes[0].label as string);
	}

	private setDefaultiGivingContsent() {
		this.insuranceForm.controls.consentForm.controls.giverConsent.patchValue(this.givingConsentType[0].value);
	}

	private setOpdManageDefault() {
		this.insuranceForm.controls.forHospitalForm.controls.conditionManageOutPatient.patchValue(
			this.yesNoRadioOptions[0].value
		);
	}

	private setIsOtherDoctor() {
		this.insuranceForm.controls.isOtherDoctor.patchValue(!this.yesNoRadioOptions[0].value);
	}

	private getPatientVitalsCCPIAndExamination() {
		const obs$ = [
			this.patientCertificateAndFormWrapperService
				.getPatientVitals(this.currentPatientVisit.patientIdUlid, this.currentPatientVisit.visitIdUlid)
				.pipe(map(response => (response.length ? response[response.length - 1].vitals : []))),
			this.patientCertificateAndFormWrapperService.getChiefComplaintAndPresentIllness(this.currentPatientVisit.visitIdUlid)
		];
		forkJoin(obs$)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response.length) {
						this.patientVitals = response[0] as VitalsView[];
						this.patientCcPi = (response[1] as ChiefComplaintViewModel) || null;
						this.setVitals();
						this.patchCcPIAndExamination();
					}
				}
			});
	}

	private setVitals() {
		this.patientVitals.forEach(item => {
			if (item.vitalType.label === PmdTypeEnum.BODY_TEMPERATURE) {
				this.patientVitalTemp = item.vitalValue;
			} else if (item.vitalType.label === PmdTypeEnum.PULSE_RATE) {
				this.patientVitalPR = item.vitalValue;
			} else if (item.vitalType.label === PmdTypeEnum.RESPIRATORY_RATE) {
				this.patientVitalRR = item.vitalValue;
			} else if (item.vitalType.label === PmdTypeEnum.BLOOD_PRESSURE_DIASTOLIC) {
				this.patientVitalBP = item.vitalValue;
			}
		});
	}

	private patchCcPIAndExamination() {
		this.insuranceForm.controls.forHospitalForm.patchValue({
			chiefComplaints: this.patientCcPi.chiefComplaint || null,
			presentIllness: this.patientCcPi.presentIllness || null,
			physicalExamination: this.patientExAndDia?.physicalExamination?.description || null
		});
	}

	private patchVisitData() {
		this.insuranceForm.patchValue({
			patientName: translateFullName(this.currentPatientVisit.patientData, this.activeLang),
			citizenId: this.currentPatientVisit.citizenId,
			sex: this.currentPatientVisit.genderId,
			dob: this.currentPatientVisit.dob,
			occupation: this.currentPatientVisit.occupation
		});
		this.currentPatientVisit.dob && this.patchAgeByDob();
		this.patchContactInfo();
		this.patchDoctor();
	}

	private patchAgeByDob() {
		const { year, days } = getDateDiff(this.currentPatientVisit.dob);
		this.insuranceForm.patchValue({
			ageYear: year,
			ageDay: days
		});
	}

	private patchDoctor() {
		if (this.currentPatientVisit && this.currentPatientVisit.doctor) {
			this.insuranceForm.controls.doctorSign.controls.signatureOwnerIdUlid.patchValue(
				this.currentPatientVisit.doctor.idUlid
			);
		}
	}

	private patchContactInfo() {
		if (this.currentPatientVisit && this.currentPatientVisit?.contactPersonDetails) {
			this.insuranceForm.controls.email.patchValue(this.currentPatientVisit.contactPersonDetails.email || null);
			if (
				this.currentPatientVisit?.contactPersonDetails &&
				this.currentPatientVisit.contactPersonDetails?.contactNumbers?.length
			) {
				const primary = this.currentPatientVisit.contactPersonDetails.contactNumbers.find(
					item => item.isPriorityContact
				);
				this.insuranceForm.controls.mobileNo.patchValue(
					primary ? primary.phoneNumber : this.currentPatientVisit.contactPersonDetails.contactNumbers[0].phoneNumber
				);
			}
		}
	}

	onIsConsentChecked(checked: boolean) {
		this.insuranceForm.controls.isConsent.patchValue(checked);
	}

	onAddNewSection() {
		this.addCertificateAndFormSection.emit();
	}

	onRelatedIllnessTypeSelected(typeId: number, checked: boolean) {
		if (checked) {
			this.selectedIllnessRelatedType.push({ illnessType: typeId } as IHospitalRelatedIllnessForm);
		} else {
			const deleteIndex = this.selectedIllnessRelatedType.findIndex(item => item.illnessType === typeId);
			this.selectedIllnessRelatedType.splice(deleteIndex, 1);
		}
		this.insuranceForm.controls.forHospitalForm.controls.relatedIllness.patchValue(this.selectedIllnessRelatedType);
	}

	updateFormGroup() {
		this.certAndFormGroup.updateValueAndValidity();
	}

	updateFormGroupOnValueChanges() {
		this.insuranceForm.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			this.updateFormGroup();
		});
	}

	onLanguageChanges() {
		this.translocoService.langChanges$.pipe(this.pickUntil()).subscribe(response => {
			this.activeLang = response;
			this.patchVisitData();
		});
	}

	reasonForClaim(reasonForClaim: number) {
		this.claimReasonTypes.map(item => {
			if (item.value === reasonForClaim) {
				this.insuranceForm.controls.reasonForClaimValue.patchValue(item.label as string);
			}
		});
	}
}
