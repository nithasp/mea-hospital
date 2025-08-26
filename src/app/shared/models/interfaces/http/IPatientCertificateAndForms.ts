import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IMasterData } from "../base/IMasterData";

import { IAttachment } from "./IAttachment";
import { IEnumData } from "./IEnumData";

// Medical Certificate Interface
export interface IMedicalCertificate {
	idUlid: string | null;
	visitIdUlid: string | null;
	patientIdUlid: string | null;
	id: string | null;
	recordedData: string | null;
	recordedTime: string | null;
	diagnosisText: string | null;
	operation: string | null;
	doctorNote: string | null;
	recoveryFromDateTime: string | null;
	recoveryToDateTime: string | null;
	recoveryDays: number | null;
	doctorSignature: IAttachment | null;
	note: string | null;
	certificateType: IMasterData | null;
}

// Insurance form interface

export interface IInsuranceForm {
	idUlid: string | null;
	visitIdUlid: string | null;
	patientIdUlid: string | null;
	telephoneNumber: string | null;
	policyNumber: string | null;
	certificateNumber: string | null;
	pertinentClinicalFinding: string | null;
	patientSymptomsDuration: number | null;
	previousHospital: string | null;
	accidentDateTime: string | null;
	accidentLocation: string | null;
	accidentCause: string | null;
	woundInjuredOrgansNature: string | null;
	isPatientTreatedByOtherDoctorBefore: number | null;
	location: string | null;
	pastTreatmentDate: string | null;
	payment: number | null;
	doctorSignature: IAttachment | null;
	claimReason: IMasterData | null;
	otherInsurance: IOtherInsurance;
	consentForm: IConsentForm;
	hospitalForm: IHospitalForm;
}

export interface IOtherInsurance {
	companyName: string | null;
	policyNumber: string | null;
}

export interface IConsentForm {
	insuredName: string | null;
	signatureDate: string | null;
	relationship: string | null;
	firstWitnessName: string | null;
	secondWitnessName: string | null;
	giver: string | null;
	givingConsentAs: IMasterData | null;
}

export interface IHospitalForm {
	previousTreatment: string | null;
	underlyingCondition: string | null;
	previousDiagnosis: string | null;
	relatedIllness: IHospitalRelatedIllnessForm[];
	adiRW: string | null;
	canManagedOpd: boolean;
	cannotManagedOpdInformation: string | null;
	reasonOfAdmission: string | null;
	planOfTreatment: string | null;
}

export interface IHospitalRelatedIllnessForm {
	illnessType: number;
	illnessDate: string;
	illnessTime: string;
}

//Reimbursement Form interface
export interface IReimbursementForm {
	idUlid: string | null;
	idInt: number | null;
	id: string | null;
	visitIdUlid: string | null;
	patientIdUlid: string | null;
	diagnosis: string | null;
	reimburseItems: IReimburseItems[];
	totalAmount: string | null;
	doctorSignature: Array<IAttachment> | null;
}

export interface IReimburseItems {
	id: number | null;
	title: string | null;
	claimable: number | null;
	nonClaimable: number | null;
}

// Referral Form Interface
export interface IReferralForm {
	idUlid: string | null;
	idInt: number | null;
	id: string | null;
	toHospital: string | null;
	patientFamilyHistory: string | null;
	resultLabXray: string | null;
	diagnosis: string | null;
	treatmentResult: string | null;
	referralReason: string | null;
	patientVisitId_Ulid: string | null;
	patientId_Ulid: string | null;
	doctorSignature: IAttachment | null;
}

export interface IPhysicalTherapyCertificateForm extends IConcurrencyRequestV2 {
	visit_uuid: string | null;
	visit_number: number | null;
	patient_id: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	doctor_uuid: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	license_number: string | null;
	date_from: string | null;
	date_to: string | null;
	medical_history_and_physical_examination: string | null;
	medical_history_and_physical_examination_local: string | null;
	physical_therapy_diagnosis: string | null;
	physical_therapy_diagnosis_local: string | null;
	physical_rehabilitation: string | null;
	physical_rehabilitation_local: string | null;
	certificate_name: number | null;
	admission_number: string | null;
	admission_id: number | null;
	languageId: number | null;
	view_language: IEnumData;
}

export interface IReferralFormV2 {
	id: number;
	refer_no: string | null;
	refer_no_local: string | null;
	referral_point: IEnumV2 | null;
	referral_options: IEnumV2 | null;
	treatment_provided: string | null;
	treatment_provided_local: string | null;
	referral_end_date: string | null;
	referral_type: IEnumV2 | null;
	to_hospital: string | null;
	to_hospital_local: string | null;
	cheif_complaint: string | null;
	cheif_complaint_local: string | null;
	past_patient_history_and_family_history: string | null;
	past_patient_history_and_family_history_local: string | null;
	present_history: string | null;
	present_history_local: string | null;
	physical_examination: string | null;
	physical_examination_local: string | null;
	result_lab_and_xray: string | null;
	result_lab_and_xray_local: string | null;
	diagnosis: string | null;
	diagnosis_local: string | null;
	main_diagnosis: string | null;
	main_diagnosis_local: string | null;
	result_of_treatment: string | null;
	result_of_treatment_local: string | null;
	reason: IEnumV2 | null;
	reason_for_sent: IEnumV2 | null;
	other_note: string | null;
	other_note_local: string | null;
	referral_date: string | null;
	view_language: IEnumV2 | null;
	signature: string | null;
	signed_date: string | null;
	created_at: string | null;
	visit_uuid: string | null;
	certificate_name: IEnumV2 | null;
  doctorSign: any;
  patient_uuid: string | null;
  admission_number: string | null;
}
