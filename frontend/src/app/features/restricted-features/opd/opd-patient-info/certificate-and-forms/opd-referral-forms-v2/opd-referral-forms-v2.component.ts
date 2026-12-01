import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { getCurrentDateTime, translateFullName } from "@shared/functions";
import {
	CertAndFormGroup,
	ReferralFormV2CertificatesRequestForm
} from "@shared/models/forms/opd-certificate-and-form.form";
import { AddressViewModel } from "@shared/models/view/address.view";
import {
	ChiefComplaintViewModel,
	PatientExaminationDiagnosisViewModel
} from "@shared/models/view/chief-complaint.view";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Component({
	selector: "app-opd-referral-forms-v2",
	templateUrl: "./opd-referral-forms-v2.component.html",
	styleUrls: ["./opd-referral-forms-v2.component.scss"]
})
export class OpdReferralFormsV2Component extends BaseComponent implements OnChanges, OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
	@Input() languageValue?: any;
	@Input() currentPatientVisit: VisitViewModel;
	@Input() currentPatientAdmission: IPDDoctorPatientListViewModel | null;
	@Output() addCertificateAndFormSection = new EventEmitter<void>();

	currentDate = getCurrentDateTime();
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	patientCcPi: ChiefComplaintViewModel;
	patientExAndDia: PatientExaminationDiagnosisViewModel;
	addressView: AddressViewModel | null = null;
	referType: IRadio[];
	inputDate: FormControl<any>;

	constructor(private formBuilder: FormBuilder, private sharedWrapperService: SharedWrapperService) {
		super();
	}

	ngOnInit(): void {
		this.getRefferType();
		if (!this.certAndFormGroup.controls.certAndForm.controls["id"]?.value) {
			this.initializeForm();
			this.setPatchInitialValue();
		}
	}

	get opdReferralForm(): FormGroup<ReferralFormV2CertificatesRequestForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<ReferralFormV2CertificatesRequestForm>;
	}

	get isViewMode(): boolean {
		return this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormMode.value === "view";
	}

	get referNoFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.referNo;
		}
		return this.opdReferralForm.controls.referNoLocal;
	}

	get treatmentProvidedFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.treatmentProvided;
		}
		return this.opdReferralForm.controls.treatmentProvidedLocal;
	}

	get toHospitalFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.toHospital;
		}
		return this.opdReferralForm.controls.toHospitalLocal;
	}

	get chiefComplaintFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.chiefComplaint;
		}
		return this.opdReferralForm.controls.chiefComplaintLocal;
	}

	get pastHistoryFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.pastHistory;
		}
		return this.opdReferralForm.controls.pastHistoryLocal;
	}

	get presentHistoryFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.presentHistory;
		}
		return this.opdReferralForm.controls.presentHistoryLocal;
	}

	get physicalExaminationFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.physicalExamination;
		}
		return this.opdReferralForm.controls.physicalExaminationLocal;
	}

	get resultLabAndXRayFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.resultLabAndXRay;
		}
		return this.opdReferralForm.controls.resultLabAndXRayLocal;
	}

	get initialDiagnosisFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.initialDiagnosis;
		}
		return this.opdReferralForm.controls.initialDiagnosisLocal;
	}

	get principleDiagnosisFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.principleDiagnosis;
		}
		return this.opdReferralForm.controls.principleDiagnosisLocal;
	}

	get resultOfTreatmentFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.resultOfTreatment;
		}
		return this.opdReferralForm.controls.resultOfTreatmentLocal;
	}

	get otherNoteFormControl(): any {
		if (this.languageValue === LanguageValueEnum.ENGLISH) {
			return this.opdReferralForm.controls.otherNote;
		}
		return this.opdReferralForm.controls.otherNoteLocal;
	}

	public referralPoint = () => {
		return this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.REFERRAL_POINTS });
	};

	public referralType = () => {
		return this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.REFERRAL_TYPE });
	};

	public referralReasons = () => {
		return this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.REFERRAL_REASON });
	};

	public referralReasonForSent = () => {
		return this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.REFERRAL_REASON_FOR_SENT });
	};

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.["languageValue"].currentValue.value !== LanguageValueEnum.ENGLISH) {
			this.languageValue = LanguageValueEnum.THAI;
		} else {
			this.languageValue = LanguageValueEnum.ENGLISH;
		}
	}

	get ReferralFormV2CertificatesRequestForm(): FormGroup<ReferralFormV2CertificatesRequestForm> {
		return this.certAndFormGroup.controls.certAndForm as FormGroup<ReferralFormV2CertificatesRequestForm>;
	}

	public setPatchInitialValue() {
		const patient_name = translateFullName(this.currentPatientVisit.patientData, "en");
		const patient_name_local = translateFullName(this.currentPatientVisit.patientData, "th") ?? patient_name;
		const doctor_name = translateFullName(this.currentPatientVisit.doctor, "en");
		const doctor_name_local = translateFullName(this.currentPatientVisit.doctor, "th") ?? doctor_name;
		this.ReferralFormV2CertificatesRequestForm.patchValue({
			certificate_name: this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value,
			visit_uuid: this.currentPatientVisit.visitIdUlid,
			patientUuid: this.currentPatientVisit.patientIdUlid,
			admissionNumber: this.currentPatientAdmission?.an
		});
	}

	initializeForm() {
		this.certAndFormGroup.controls.certAndForm = this.formBuilder.group<ReferralFormV2CertificatesRequestForm>(
			new ReferralFormV2CertificatesRequestForm()
		);
	}

	referralTypeChanged(data: string) {
		const matchedOption = this.referType.find(option => option.label === data);
		if (matchedOption) {
			this.opdReferralForm.controls.referralOptionsId.setValue(matchedOption.id!);
		}
	}

	onAddNewSection() {
		this.addCertificateAndFormSection.emit();
	}

	private getRefferType() {
		this.sharedWrapperService
			.getEnumTypeRadio({ enum_type: EnumTypesApiEnum.REFERRAL_OPTIONS })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: referType => {
					this.referType = referType;
					this.setDefaultValue();
				},
				error: error => {}
			});
	}

	setDefaultValue() {
		const referralOptionsId = this.certAndFormGroup.controls.certAndForm.controls["referralOptionsId"]?.value;

		if (!referralOptionsId) {
			if (this.referType.length > 0) {
				this.opdReferralForm.controls.referralOptionsValue.setValue(this.referType[0].label!);
				this.opdReferralForm.controls.referralOptionsId.setValue(this.referType[0].id!);
			}
		} else {
			const matchedOption = this.referType.find(option => option.id === referralOptionsId);
			this.opdReferralForm.controls.referralOptionsValue.setValue(matchedOption?.label!);
			this.opdReferralForm.controls.referralOptionsId.setValue(matchedOption?.id!);
		}
	}
}
