import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { InsuranceFormReasonForClaimEnum, OpdCertificateFormEnum } from "@shared/enums/opd-certificate-forms-type.enum";
import { formatDateTime, getUTCDateTime } from "@shared/functions/date.functions";

import {
	DeclarationCertificateRequestFormModel,
	InsuranceConsentFormModel,
	InsuranceFormModel,
	InsuranceHospitalFormModel,
	InsuranceHospitalRelatedIllnessFormModel,
	MedCertMeaFormModel,
	MedCertMotherAndChildFormModel,
	MedicalCertificateAcConditionedRequestFormModel,
	MedicalCertificateDriverLicenseFormModel,
	MedicalCertificateRequestFiveFormModel,
	MedicalCertificateRequestFormModel,
	MedicalDivisinMeahFormModel,
	PhysicalTherapyCertificateFormModel,
	ProstheticCertificatesRequestFormModel,
	ReferralFormModel,
	ReferralFormV2RequestFormModel,
	ReimbursementClaimControlsFormModel,
	ReimbursementFormModel,
	SignatureGroupFormModel
} from "../forms/opd-certificate-and-form.form";
import { IDeletableEntity } from "../interfaces/base/IBase";

import { DeclarationCertificateRequestPayload } from "./declaration-certificate-request.payload";
import { MedicalCertificateAcConditionedRequestPayload } from "./medical-certificate-ac-conditioned-request.payload";
import { MedicalCertificateRequestPayload } from "./medical-certificate-request.payload";
import { MedicalCertificateRequestFivePayload } from "./medical-certificate-request-five.payload";
import { MedicalDivisionMeahPayload } from "./medical-division-meah.payload";
import { MedicalCertificateDriverLicensePayload } from "./medicalCertificateDriverLicense.payload";
import { PhysicalTherapistPayload } from "./physical-certificate.payload";
import { ProstheticCertificatesRequestPayload } from "./prosthetic-certificate-request.payload";
import { ReferralCertificateRequestPayload } from "./referral-certificate-request.payload";

// Medical Certificate Payload
export class MedicalCertificatePayload {
	diagnosis: string | null;
	operation: string | null;
	doctorNote: string | null;
	recoveryFromDateTime: string | null;
	recoveryToDateTime: string | null;
	recoveryDays: number | null;
	doctorIdUlid: string | null;
	doctorSignatureIdUlid: string | null;
	certificateType: number | null;
	note: string | null;

	static mapFromMortherAndChildFormModel(formData: MedCertMotherAndChildFormModel): MedicalCertificatePayload {
		const payload = new MedicalCertificatePayload();
		payload.diagnosis = formData.diagnosis;
		payload.doctorNote = formData.doctorNote;
		payload.recoveryFromDateTime = getUTCDateTime(formData.recoveryDateRange?.begin as string);
		payload.recoveryToDateTime = getUTCDateTime(formData.recoveryDateRange?.end as string);
		payload.recoveryDays = formData.recoveryDaysCount;
		payload.certificateType = formData.certificateType;
		payload.doctorIdUlid = formData.doctorSign.signatureOwnerIdUlid;
		payload.doctorSignatureIdUlid = formData.doctorSign.signatureIdUlid;
		return payload;
	}

	static mapFromMeaFormModel(formData: MedCertMeaFormModel): MedicalCertificatePayload {
		const payload = new MedicalCertificatePayload();
		payload.diagnosis = formData.diagnosis;
		payload.doctorNote = formData.doctorNote;
		payload.recoveryFromDateTime = formData.recoveryDateRange?.begin as string;
		payload.recoveryToDateTime = formData.recoveryDateRange?.end as string;
		payload.recoveryDays = formData.recoveryDaysCount;
		payload.certificateType = formData.certificateType;
		payload.operation = formData.operation;
		payload.doctorIdUlid = formData.doctorSign.signatureOwnerIdUlid;
		payload.doctorSignatureIdUlid = formData.doctorSign.signatureIdUlid;
		return payload;
	}
}

// Insurance Payload
export class InsuranceFormPayload {
	telephoneNumber: string | null;
	policyNumber: string | null;
	certificateNumber: string | null;
	claimReason: number | null;
	pertinentClinicalFinding: string | null;
	patientSymptomsDuration: number | null;
	previousHospital: string | null;
	accidentDateTime: string | null;
	accidentLocation: string | null;
	accidentCause: string | null;
	woundInjuredOrgansNature: string | null;
	isPatientTreatedByOtherDoctorBefore: boolean | null;
	location: string | null;
	pastTreatmentDate: string | null;
	payment: number | null;
	doctorIdUlid: string | null;
	doctorSignatureIdUlid: string | null;
	otherInsuranceCompanyName: string | null;
	otherInsurancePolicyNumber: string | null;
	hospitalInsuranceFormData: InsuranceHospitalFormPayload | null;
	consentLetterData: InsuranceConsentLetterPayload | null;

	static mapFromFormModel(formData: InsuranceFormModel): InsuranceFormPayload {
		const payload = new InsuranceFormPayload();
		payload.telephoneNumber = formData.teleNo;
		payload.policyNumber = formData.policyNo;
		payload.certificateNumber = formData.certificateNo;
		payload.claimReason = formData.reasonForClaim;
		if (formData.reasonForClaimValue === InsuranceFormReasonForClaimEnum.ILLNESS) {
			payload.pertinentClinicalFinding = formData.clinicalFinding;
			payload.patientSymptomsDuration = formData.symptonsDays;
			payload.previousHospital = formData.previousHospital;

			payload.accidentDateTime = null;
			payload.accidentLocation = null;
			payload.accidentCause = null;
			payload.woundInjuredOrgansNature = null;
		} else {
			payload.accidentDateTime = getUTCDateTime(formData.accidentDateTime as string);
			payload.accidentLocation = formData.accidentLocation;
			payload.accidentCause = formData.causeOfAccident;
			payload.woundInjuredOrgansNature = formData.affectedOrgan;

			payload.pertinentClinicalFinding = null;
			payload.patientSymptomsDuration = null;
			payload.previousHospital = null;
		}

		payload.isPatientTreatedByOtherDoctorBefore = (formData.isOtherDoctor as boolean) || false;
		payload.location = formData.otherDocLocation;
		payload.pastTreatmentDate = formData.pastTreatDate;
		payload.payment = formData.payment;
		payload.doctorIdUlid = formData.doctorSign.signatureOwnerIdUlid;
		payload.doctorSignatureIdUlid = formData.doctorSign.signatureIdUlid;
		payload.otherInsuranceCompanyName = formData.otherCompanyName;
		payload.otherInsurancePolicyNumber = formData.otherPolicyNo;
		payload.hospitalInsuranceFormData = formData.forHospitalForm
			? InsuranceHospitalFormPayload.mapFromFormModel(formData.forHospitalForm)
			: null;
		payload.consentLetterData = formData.consentForm
			? InsuranceConsentLetterPayload.mapFromFormModel(formData.consentForm)
			: null;
		return payload;
	}
}

export class InsuranceHospitalFormPayload {
	previousTreatment: string | null;
	underlyingCondition: string | null;
	previousDiagnosis: string | null;
	adiRW: string | null;
	canManagedOpd: boolean | null;
	cannotManagedOpdInformation: string | null;
	reasonOfAdmission: string | null;
	planOfTreatment: string | null;
	illness: IDeletableEntity<InsuranceHospitalIllnessPayload, number>;

	static mapFromFormModel(formData: InsuranceHospitalFormModel): InsuranceHospitalFormPayload {
		const payload = new InsuranceHospitalFormPayload();
		payload.previousDiagnosis = formData.previousDiagnosis;
		payload.underlyingCondition = formData.underlyingCondition;
		payload.previousTreatment = formData.previousTreatment;
		payload.adiRW = formData.adirw;
		payload.canManagedOpd = formData.conditionManageOutPatient;
		payload.cannotManagedOpdInformation = formData.noConditionManageOutPatient;
		payload.reasonOfAdmission = formData.reasonOfAdmission;
		payload.planOfTreatment = formData.planOfTreatment;
		payload.illness = {
			items: formData.relatedIllness?.length
				? formData.relatedIllness?.map(item => InsuranceHospitalIllnessPayload.mapFromFormModel(item))
				: [],
			deletedItems: []
		};
		return payload;
	}
}

export class InsuranceHospitalIllnessPayload {
	illnessType: number | null;
	illnessDate: string | null;
	illnessTime: string | null;

	static mapFromFormModel(formData: InsuranceHospitalRelatedIllnessFormModel): InsuranceHospitalIllnessPayload {
		const payload = new InsuranceHospitalIllnessPayload();
		payload.illnessType = formData.illnessType;
		payload.illnessDate = formData.illnessDate;
		payload.illnessTime = formData.illnessTime;
		return payload;
	}
}

export class InsuranceConsentLetterPayload {
	insuredName: string | null;
	signatureDate: string | null;
	relationship: string | null;
	firstWitnessName: string | null;
	secondWitnessName: string | null;
	giver: string | null;
	givingConsentAs: number | null;

	static mapFromFormModel(formData: InsuranceConsentFormModel): InsuranceConsentLetterPayload {
		const payload = new InsuranceConsentLetterPayload();
		payload.insuredName = formData.insuredPerson;
		payload.signatureDate = formData.signDate && formatDateTime(formData.signDate as string, DATE_PAYLOAD_FORMAT);
		payload.relationship = formData.relationship;
		payload.firstWitnessName = formData.witnessName1;
		payload.secondWitnessName = formData.witnessName2;
		payload.giver = formData.giver;
		payload.givingConsentAs = formData.giverConsent;
		return payload;
	}
}

// Reimbursement Form Payload

export class ReimbursementFormPayload {
	idUlid: any;
	diagnosis: string | null;
	totalAmount: string | null;
	settlements: IDeletableEntity<ReimbursementFormItemPayload, number>;
	signatures: IDeletableEntity<SignaturePayload, number>;
	position: string | null;
	doctorIdUlid: string | null;

	static mapFromFormModel(formData: ReimbursementFormModel): ReimbursementFormPayload {
		const payload = new ReimbursementFormPayload();
		payload.idUlid = formData.id;
		payload.diagnosis = formData.diagnosis;
		payload.totalAmount = formData.totalAmount?.toString() as string;
		payload.settlements = {
			items: formData.amountsControls
				? formData.amountsControls.map(item => ReimbursementFormItemPayload.mapFromFormModel(item))
				: [],
			deletedItems: []
		};
		payload.signatures = {
			items: formData.doctorSign ? formData.doctorSign?.map(item => SignaturePayload.mapFromFormModel(item)) : [],
			deletedItems: []
		};
		payload.doctorIdUlid = formData.doctorSign[0].signatureOwnerIdUlid;
		payload.position = formData.doctorSign[0].position as string;
		return payload;
	}
}

export class ReimbursementFormItemPayload {
	id: number | null;
	title: string | null;
	claimable: string | null;
	nonClaimable: string | null;

	static mapFromFormModel(formData: ReimbursementClaimControlsFormModel): ReimbursementFormItemPayload {
		const payload = new ReimbursementFormItemPayload();
		payload.id = formData.id;
		payload.title = formData.title as string;
		payload.claimable = formData.claimableAmount?.toString() as string;
		payload.nonClaimable = formData.nonClaimableAmount?.toString() as string;
		return payload;
	}
}

export class SignaturePayload {
	documentIdUlid: string | null;
	sign: string | null;
	position: string | null;

	static mapFromFormModel(formData: SignatureGroupFormModel): SignaturePayload {
		const payload = new SignaturePayload();
		payload.documentIdUlid = formData.signatureIdUlid;
		payload.sign = formData.signerName as string;
		payload.position = formData.position;
		return payload;
	}
}

// Referral Form Payload
export class ReferralFormPayload {
	id: any;
	toHospital: string | null;
	patientFamilyHistory: string | null;
	resultLabXray: string | null;
	diagnosis: string | null;
	treatmentResult: string | null;
	referralReason: string | null;
	doctorIdUlid: string | null;
	doctorSignatureIdUlid: string | null;

	static mapFromFormModel(formData: ReferralFormModel): ReferralFormPayload {
		const payload = new ReferralFormPayload();
		payload.id = formData.id;
		payload.toHospital = formData.toHospital;
		payload.patientFamilyHistory = formData.patientPastHistory;
		payload.resultLabXray = formData.resultLabXRay;
		payload.diagnosis = formData.diagnosis;
		payload.treatmentResult = formData.resultOfTreatment;
		payload.referralReason = formData.reasonForSend;
		payload.doctorIdUlid = formData.doctorSign.signatureOwnerIdUlid;
		payload.doctorSignatureIdUlid = formData.doctorSign.signatureIdUlid;
		return payload;
	}
}

const formTypeEnum = OpdCertificateFormEnum;

export class PatientOrderCertificatePayload {
	mea_certificates_request?: MedicalCertificateRequestFormModel;
	mea_physical_therapy_certificate_request?: PhysicalTherapyCertificateFormModel;
	medical_certificate_air_condition_request?: MedicalCertificateAcConditionedRequestFormModel;
	medical_certificate_driver_license_request?: MedicalCertificateDriverLicenseFormModel;
	mdmea_certificates_request?: MedicalDivisinMeahFormModel;
	medical_certificate5_request?: MedicalCertificateRequestFiveFormModel;
	declaration_certificate_request?: DeclarationCertificateRequestFormModel;
	prosthetic_certificates_request?: ProstheticCertificatesRequestFormModel;
	referral_form_request?: ReferralFormV2RequestFormModel;

	static mapFromFormModel(formData: any): PatientOrderCertificatePayload {
		const payload = new PatientOrderCertificatePayload();
		formData.forEach((row: any, index: number) => {
			let formDataType = row.certAndLangSelector.getRawValue();
			switch (formDataType.certAndFormTypeValue) {
				case formTypeEnum.MEDICAL_CERITIFICATE:
					payload.mea_certificates_request =
						MedicalCertificateRequestPayload.mapFromViewModel(
							row.certAndForm.getRawValue(),
							row.certAndLangSelector.getRawValue()
						) ?? null;
					break;
				case formTypeEnum.PHYSICAL_THERAPY_CERTIFICATE:
					payload.mea_physical_therapy_certificate_request =
						PhysicalTherapistPayload.mapFromFormModel(
							row.certAndForm.getRawValue(),
							row.certAndLangSelector.getRawValue()
						) ?? null;
					break;

				case formTypeEnum.MEDICAL_CERTIFICATE_FOR_WORKING_IN_AC_ENVIRONMENTS:
					payload.medical_certificate_air_condition_request =
						MedicalCertificateAcConditionedRequestPayload.mapFromViewModel(
							row.certAndForm.getRawValue(),
							row.certAndLangSelector.getRawValue()
						) ?? null;
					break;

				case formTypeEnum.MEDICAL_CERTIFICATE_FOR_DRIVERS_LICENSE:
					payload.medical_certificate_driver_license_request =
						MedicalCertificateDriverLicensePayload.mapFromViewModel(
							row.certAndForm.getRawValue(),
							row.certAndLangSelector.getRawValue()
						) ?? null;
					break;

				case formTypeEnum.MEDICAL_DIVISION_MEAH:
					payload.mdmea_certificates_request =
						MedicalDivisionMeahPayload.mapFromFormModel(
							row.certAndForm.getRawValue(),
							row.certAndLangSelector.getRawValue()
						) ?? null;
					break;

				case formTypeEnum.MEDICAL_CERTIFICATE_5:
					let Check = row.certAndForm.getRawValue();
					if (Check?.id === null) {
						delete Check["id"];
					}

					payload.medical_certificate5_request =
						MedicalCertificateRequestFivePayload.mapFromViewModel(Check, row.certAndLangSelector.getRawValue()) ?? null;
					break;

				case formTypeEnum.DECLARATION_OF_INTENT_NOT_TO_CONSENT:
					payload.declaration_certificate_request =
						DeclarationCertificateRequestPayload.mapFromViewModel(
							row.certAndForm.getRawValue(),
							row.certAndLangSelector.getRawValue()
						) ?? null;
					break;

				case formTypeEnum.CERTIFICATES_FOR_MEDICINES_PROSTHETIC_ORGANS:
					payload.prosthetic_certificates_request =
						ProstheticCertificatesRequestPayload.mapFromViewModel(
							row.certAndForm.getRawValue(),
							row.certAndLangSelector.getRawValue()
						) ?? null;
					break;

				case formTypeEnum.REFERRALV2:
					payload.referral_form_request =
						ReferralCertificateRequestPayload.mapFromViewModel(
							row.certAndForm.getRawValue(),
							row.certAndLangSelector.getRawValue()
						) ?? null;
					break;

				default:
					break;
			}
		});

		return payload;
	}
}
