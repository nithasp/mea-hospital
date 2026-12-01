import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { SignatureGroupFormModel } from "../forms/opd-certificate-and-form.form";
import { IAttachment } from "../interfaces/http/IAttachment";
import {
	IConsentForm,
	IHospitalForm,
	IHospitalRelatedIllnessForm,
	IInsuranceForm,
	IMedicalCertificate,
	IOtherInsurance,
	IPhysicalTherapyCertificateForm,
	IReferralForm,
	IReferralFormV2,
	IReimburseItems,
	IReimbursementForm
} from "../interfaces/http/IPatientCertificateAndForms";

import { SwiperItemViewModel } from "./image-swiper.view";

// Medical Certificate View model
export class MedicalCertificateViewModel {
	certidUlid: string | null;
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
	doctorSignatureView: SwiperItemViewModel;
	note: string | null;
	certificateTypeId: number | null;
	certificateTypeValue: string | null;

	static mapViewFromHttp(httpData: IMedicalCertificate): MedicalCertificateViewModel {
		const viewData = new MedicalCertificateViewModel();
		viewData.certidUlid = httpData.idUlid;
		viewData.visitIdUlid = httpData.visitIdUlid;
		viewData.patientIdUlid = httpData.patientIdUlid;
		viewData.id = httpData.id;
		viewData.recordedData = httpData.recordedData;
		viewData.recordedTime = httpData.recordedTime;
		viewData.diagnosisText = httpData.diagnosisText;
		viewData.operation = httpData.operation;
		viewData.doctorNote = httpData.doctorNote;
		viewData.recoveryFromDateTime = formatLocalDateTime(httpData.recoveryFromDateTime as string);
		viewData.recoveryDays = httpData.recoveryDays;
		viewData.doctorSignature = httpData.doctorSignature;
		if (viewData.doctorSignature) {
			viewData.doctorSignatureView = SwiperItemViewModel.mapFromHttpModel(viewData.doctorSignature);
		}
		viewData.note = httpData.note;
		viewData.certificateTypeId = httpData.certificateType ? httpData.certificateType.idInt : null;
		viewData.certificateTypeValue = httpData.certificateType ? httpData.certificateType.label : null;
		return viewData;
	}
}

// Insurance form view model

export class InsuranceFormViewModel {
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
	doctorSignatureView: SwiperItemViewModel | null;
	claimReasonId: number | null;
	claimReasonValue: string | null;
	otherInsurance: OtherInsuranceViewModel | null;
	consentForm: InsuranceConsentFormViewModel | null;
	hospitalForm: InsuranceHospitalFormViewModel | null;

	static mapFromHttp(httpData: IInsuranceForm): InsuranceFormViewModel {
		const viewData = new InsuranceFormViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.visitIdUlid = httpData.visitIdUlid;
		viewData.patientIdUlid = httpData.patientIdUlid;
		viewData.telephoneNumber = httpData.telephoneNumber;
		viewData.certificateNumber = httpData.certificateNumber;
		viewData.pertinentClinicalFinding = httpData.pertinentClinicalFinding;
		viewData.patientSymptomsDuration = httpData.patientSymptomsDuration;
		viewData.previousHospital = httpData.previousHospital;
		viewData.accidentDateTime = formatLocalDateTime(httpData.accidentDateTime as string);
		viewData.accidentLocation = httpData.accidentLocation;
		viewData.accidentCause = httpData.accidentCause;
		viewData.woundInjuredOrgansNature = httpData.woundInjuredOrgansNature;
		viewData.isPatientTreatedByOtherDoctorBefore = httpData.isPatientTreatedByOtherDoctorBefore;
		viewData.location = httpData.location;
		viewData.pastTreatmentDate = httpData.pastTreatmentDate;
		viewData.payment = httpData.payment;
		viewData.doctorSignature = httpData.doctorSignature;
		viewData.doctorSignatureView = httpData.doctorSignature
			? SwiperItemViewModel.mapFromHttpModel(httpData.doctorSignature)
			: null;
		viewData.claimReasonId = httpData.claimReason ? httpData.claimReason.idInt : null;
		viewData.claimReasonValue = httpData.claimReason ? httpData.claimReason.label : null;
		viewData.consentForm = httpData.consentForm
			? InsuranceConsentFormViewModel.mapFromHttp(httpData.consentForm)
			: null;
		viewData.hospitalForm = httpData.hospitalForm
			? InsuranceHospitalFormViewModel.mapFromHttp(httpData.hospitalForm)
			: null;
		viewData.otherInsurance = httpData.otherInsurance
			? OtherInsuranceViewModel.mapFromHttp(httpData.otherInsurance)
			: null;
		return viewData;
	}
}

export class OtherInsuranceViewModel {
	companyName: string | null;
	policyNumber: string | null;

	static mapFromHttp(httpData: IOtherInsurance): OtherInsuranceViewModel {
		const viewData = new OtherInsuranceViewModel();
		viewData.companyName = httpData.companyName;
		viewData.policyNumber = httpData.policyNumber;
		return viewData;
	}
}

export class InsuranceConsentFormViewModel {
	insuredName: string | null;
	signatureDate: string | null;
	relationship: string | null;
	firstWitnessName: string | null;
	secondWitnessName: string | null;
	giver: string | null;
	givingConsentAsId: number | null;
	givingConsentAsValue: string | null;

	static mapFromHttp(httpData: IConsentForm): InsuranceConsentFormViewModel {
		const viewData = new InsuranceConsentFormViewModel();
		viewData.insuredName = httpData?.insuredName;
		viewData.signatureDate = httpData?.signatureDate;
		viewData.firstWitnessName = httpData?.firstWitnessName;
		viewData.secondWitnessName = httpData?.secondWitnessName;
		viewData.giver = httpData?.giver;
		viewData.givingConsentAsId = httpData.givingConsentAs ? httpData?.givingConsentAs.idInt : null;
		viewData.givingConsentAsValue = httpData.givingConsentAs ? httpData?.givingConsentAs.label : null;

		return viewData;
	}
}

export class InsuranceHospitalFormViewModel {
	previousTreatment: string | null;
	underlyingCondition: string | null;
	previousDiagnosis: string | null;
	relatedIllness: InsuranceHospitalRelatedIllnessViewModel[];
	adiRW: string | null;
	canManagedOpd: boolean | null;
	cannotManagedOpdInformation: string | null;
	reasonOfAdmission: string | null;
	planOfTreatment: string | null;

	static mapFromHttp(httpData: IHospitalForm): InsuranceHospitalFormViewModel {
		const viewData = new InsuranceHospitalFormViewModel();
		viewData.previousDiagnosis = httpData?.previousDiagnosis;
		viewData.underlyingCondition = httpData?.underlyingCondition;
		viewData.previousDiagnosis = httpData?.previousDiagnosis;
		viewData.adiRW = httpData?.adiRW;
		viewData.canManagedOpd = httpData?.canManagedOpd;
		viewData.reasonOfAdmission = httpData?.reasonOfAdmission;
		viewData.planOfTreatment = httpData?.planOfTreatment;
		viewData.relatedIllness = httpData?.relatedIllness
			? httpData?.relatedIllness.map(item => InsuranceHospitalRelatedIllnessViewModel.mapFromHttp(item))
			: [];
		return viewData;
	}
}

export class InsuranceHospitalRelatedIllnessViewModel {
	illnessType: number;
	illnessDate: string;
	illnessTime: string;

	static mapFromHttp(httpData: IHospitalRelatedIllnessForm) {
		const viewData = new InsuranceHospitalRelatedIllnessViewModel();
		viewData.illnessType = httpData.illnessType;
		viewData.illnessDate = httpData.illnessDate;
		viewData.illnessTime = httpData.illnessTime;
		return viewData;
	}
}

// Reimbursement Form View Model

export class ReimbursementViewModel {
	idUlid: string | null;
	idInt: number | null;
	id: string | null;
	visitIdUlid: string | null;
	patientIdUlid: string | null;
	diagnosis: string | null;
	reimbursedItems: ReimburseItemsViewModel[];
	totalAmount: string | null;
	doctorSignature: Array<IAttachment> | null;

	static mapFromHttp(httpData: IReimbursementForm): ReimbursementViewModel {
		const viewData = new ReimbursementViewModel();
		viewData.idUlid = httpData?.idUlid;
		viewData.idInt = httpData?.idInt;
		viewData.id = httpData?.id;
		viewData.visitIdUlid = httpData?.visitIdUlid;
		viewData.patientIdUlid = httpData?.patientIdUlid;
		viewData.diagnosis = httpData?.diagnosis;
		viewData.reimbursedItems = httpData?.reimburseItems
			? httpData.reimburseItems.map(item => ReimburseItemsViewModel.mapFromHttp(item))
			: [];
		viewData.totalAmount = httpData?.totalAmount;
		viewData.doctorSignature = httpData?.doctorSignature;
		return viewData;
	}
}

export class ReimburseItemsViewModel {
	id: number | null;
	title: string | null;
	claimable: number | null;
	nonClaimable: number | null;

	static mapFromHttp(httpData: IReimburseItems): ReimburseItemsViewModel {
		const viewData = new ReimburseItemsViewModel();
		viewData.id = httpData?.id;
		viewData.title = httpData?.title;
		viewData.claimable = httpData?.claimable;
		viewData.nonClaimable = httpData?.nonClaimable;
		return viewData;
	}
}

export class ReferralFormViewModel {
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

	static mapFromHttp(httpData: IReferralForm): ReferralFormViewModel {
		const viewData = new ReferralFormViewModel();
		viewData.idUlid = httpData?.idUlid;
		viewData.idInt = httpData?.idInt;
		viewData.id = httpData?.id;
		viewData.toHospital = httpData?.toHospital;
		viewData.patientFamilyHistory = httpData?.patientFamilyHistory;
		viewData.diagnosis = httpData?.diagnosis;
		viewData.treatmentResult = httpData?.treatmentResult;
		viewData.referralReason = httpData?.referralReason;
		viewData.patientVisitId_Ulid = httpData?.patientVisitId_Ulid;
		viewData.patientId_Ulid = httpData?.patientId_Ulid;
		viewData.doctorSignature = httpData?.doctorSignature;
		return viewData;
	}
}

export class PhysicalTherapyCertificateFormViewModel extends ConcurrencyRequestV2 {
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
	certificate_name: any | null;
	admission_number: string | null;
	admission_id: number | null;
	view_language: number | null;

	static mapFromView(httpData: IPhysicalTherapyCertificateForm): PhysicalTherapyCertificateFormViewModel {
		const viewData = new PhysicalTherapyCertificateFormViewModel();
		viewData.id = httpData.id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.visit_number = httpData.visit_number;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_name = httpData.patient_name;
		viewData.patient_name_local = httpData.patient_name_local;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.doctor_name_local = httpData.doctor_name_local;
		viewData.license_number = httpData.license_number;
		viewData.date_from = httpData.date_from;
		viewData.date_to = httpData.date_to;
		viewData.medical_history_and_physical_examination = httpData.medical_history_and_physical_examination;
		viewData.medical_history_and_physical_examination_local = httpData.medical_history_and_physical_examination_local;
		viewData.physical_therapy_diagnosis = httpData.physical_therapy_diagnosis;
		viewData.physical_therapy_diagnosis_local = httpData.physical_therapy_diagnosis_local;
		viewData.physical_rehabilitation = httpData.physical_rehabilitation;
		viewData.physical_rehabilitation_local = httpData.physical_rehabilitation_local;
		viewData.certificate_name = httpData?.certificate_name;
		viewData.admission_number = httpData?.admission_number;
		viewData.admission_id = httpData?.admission_id;
		viewData.view_language = httpData.view_language.id;
		return viewData;
	}
}
export class ReferralFormV2ViewModel {
  id: number;
  view_language_id: number | null;
	view_language_value: string | null;
	refer_no: string | null;
	refer_no_local: string | null;
	referral_point: number | null;
	referral_options: number | null;
	treatment_provided: string | null;
	treatment_provided_local: string | null;
	referral_end_date: string | null;
	referral_type: number | null;
	to_hospital: string | null;
	to_hospital_local: string | null;
	chief_complaint: string | null;
	chief_complaint_local: string | null;
	past_history: string | null;
	past_history_local: string | null;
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
	reason: number | null;
	reason_for_sent: number | null;
	other_note: string | null;
	other_note_local: string | null;
	signature: string | null;
	signed_date: string | null;
	created_date: string | null;
  certificate_name: number | null;
	visit_uuid: string | null;
  doctorSign: SignatureGroupFormModel | null;
  patient_uuid: string | null;
  admission_number: string | null;

	static mapFromView(httpData: IReferralFormV2): ReferralFormV2ViewModel {
		const viewData = new ReferralFormV2ViewModel();

    viewData.id = httpData.id;
    viewData.view_language_id = httpData.view_language?.id ?? null;
    viewData.view_language_value = httpData.view_language?.name ?? null;
    viewData.refer_no = httpData.refer_no;
    viewData.refer_no_local = httpData.refer_no_local;
    viewData.referral_point = httpData.referral_point?.id ?? null;
    viewData.referral_options = httpData.referral_options?.id ?? null;
    viewData.treatment_provided = httpData.treatment_provided;
    viewData.treatment_provided_local = httpData.treatment_provided_local;
    viewData.referral_end_date = httpData.referral_end_date;
    viewData.referral_type = httpData.referral_type?.id ?? null;
    viewData.to_hospital = httpData.to_hospital;
    viewData.to_hospital_local = httpData.to_hospital_local;
    viewData.chief_complaint = httpData.cheif_complaint;
    viewData.chief_complaint_local = httpData.cheif_complaint_local;
    viewData.past_history = httpData.past_patient_history_and_family_history;
    viewData.past_history_local = httpData.past_patient_history_and_family_history_local;
    viewData.present_history = httpData.present_history;
    viewData.present_history_local = httpData.present_history_local;
    viewData.physical_examination = httpData.physical_examination;
    viewData.physical_examination_local = httpData.physical_examination_local;
    viewData.result_lab_and_xray = httpData.result_lab_and_xray;
    viewData.result_lab_and_xray_local = httpData.result_lab_and_xray_local;
    viewData.diagnosis = httpData.diagnosis;
    viewData.diagnosis_local = httpData.diagnosis_local;
    viewData.main_diagnosis = httpData.main_diagnosis;
    viewData.main_diagnosis_local = httpData.main_diagnosis_local;
    viewData.result_of_treatment = httpData.result_of_treatment;
    viewData.result_of_treatment_local = httpData.result_of_treatment_local;
    viewData.reason = httpData.reason?.id ?? null;
    viewData.reason_for_sent = httpData.reason_for_sent?.id ?? null;
    viewData.other_note = httpData.other_note;
    viewData.other_note_local = httpData.other_note_local;
    viewData.signature = httpData.signature;
    viewData.signed_date = httpData.signed_date;
    viewData.created_date = httpData.created_at;
    viewData.certificate_name = httpData.certificate_name?.id ?? null;
		viewData.visit_uuid = httpData.visit_uuid;
    viewData.doctorSign = httpData.doctorSign;
    viewData.patient_uuid = httpData.patient_uuid;
    viewData.admission_number = httpData.admission_number;

		return viewData;
	}
}
