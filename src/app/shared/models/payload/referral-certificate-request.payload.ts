import { ReferralFormV2RequestFormModel } from "../forms/opd-certificate-and-form.form";

export class ReferralCertificateRequestPayload {
	id: number | null;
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
	reason: number | null;
	reason_for_sent: number | null;
	other_note: string | null;
	other_note_local: string | null;
	referral_date: string | null;
	view_language: number | null;
	signature: string | null;
	signed_date: string | null;
	certificate_name: number | null;
	visit_uuid: string | null;
	patient_uuid: string | null;
	admission_number: string | null;

	static mapFromViewModel(formData: ReferralFormV2RequestFormModel, languageData: { languageId: number }): any {
		const payload = new ReferralCertificateRequestPayload();

		payload.id = formData.id;
		payload.refer_no = formData.referNo;
		payload.refer_no_local = formData.referNoLocal;
		payload.referral_point = formData.referralPoint;
		payload.referral_options = formData.referralOptionsId;
		payload.treatment_provided = formData.treatmentProvided;
		payload.treatment_provided_local = formData.treatmentProvidedLocal;
		payload.referral_end_date = formData.referralEndDate;
		payload.referral_type = formData.referralType;
		payload.to_hospital = formData.toHospital;
		payload.to_hospital_local = formData.toHospitalLocal;
		payload.cheif_complaint = formData.chiefComplaint;
		payload.cheif_complaint_local = formData.chiefComplaintLocal;
		payload.past_patient_history_and_family_history = formData.pastHistory;
		payload.past_patient_history_and_family_history_local = formData.pastHistoryLocal;
		payload.present_history = formData.presentHistory;
		payload.present_history_local = formData.presentHistoryLocal;
		payload.physical_examination = formData.physicalExamination;
		payload.physical_examination_local = formData.physicalExaminationLocal;
		payload.result_lab_and_xray = formData.resultLabAndXRay;
		payload.result_lab_and_xray_local = formData.resultLabAndXRayLocal;
		payload.diagnosis = formData.initialDiagnosis;
		payload.diagnosis_local = formData.initialDiagnosisLocal;
		payload.main_diagnosis = formData.principleDiagnosis;
		payload.main_diagnosis_local = formData.principleDiagnosisLocal;
		payload.result_of_treatment = formData.resultOfTreatment;
		payload.result_of_treatment_local = formData.resultOfTreatmentLocal;
		payload.reason = formData.reason;
		payload.reason_for_sent = formData.reasonForSent;
		payload.other_note = formData.otherNote;
		payload.other_note_local = formData.otherNoteLocal;
		payload.other_note_local = formData.otherNoteLocal;
		payload.signature = formData.doctorSign.signBase64;
		payload.signed_date = formData.signedDate;
		payload.view_language = languageData?.languageId;
		payload.certificate_name = formData.certificate_name;
		payload.visit_uuid = formData.visit_uuid;
		payload.patient_uuid = formData.patientUuid;
		payload.admission_number = formData.admissionNumber;

		return payload;
	}
}
