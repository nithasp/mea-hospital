import { FormGroup } from "@angular/forms";
import { IIpdAdmissionNotePhysicalExamAndHistoryForm } from "../forms/ipd-admission-note-physical-exam-and-history.form";
import { DATE_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { concatLocalDateTime, formatDate } from "@shared/functions";

interface Diagnosis {
	medical_code_name: string;
	// medical_code_name_id: string;
	// medical_parent_code_name: string;
	// medical_parent_code_id: string;
	// diagnosis_id: any;
	diagnosis_type_id: number;
	diagnosis_type_name: string;
	medical_code_id: number;
	note: string | null;
	is_locked: boolean;
	is_favourite: boolean;
}

export class IpdAdmissionNotePhysicalExamAndHistoryPayload {
	id: number | undefined;
	patient_uuid: string | null;
	staff_uuid: string | null;
	hospital_uuid: string | null;
	admission_number: string | null;
	admission_time: string | null;
	admission_date: string | null;
	temperature: number | null;
	pr: number | null;
	rr: number | null;
	bp_systolic: number | null;
	bp_diastolic: number | null;
	chief_complaint: string | null;
	present_illness: string | null;
	past_history: string | null;
	patient_family_history: string | null;
	drug_allergy: string | null;
	pre_admission_result: string | null;
	recorded_by: string | null;
	diagnosis: Diagnosis[] | null;
	ward_id: number | null;
	room_id: number | null;
	recorded_by_name: string | null;
	bed_id: number | null;

	static mapFromFormModel(
		formData: FormGroup<IIpdAdmissionNotePhysicalExamAndHistoryForm>["value"],
		patientUuid: string,
		staffUuid: string,
		hospitalUuid: string,
		admissionNumber: string,
		wardId: number,
		roomId: number,
    bedId: number
	): IpdAdmissionNotePhysicalExamAndHistoryPayload {
		const payload: IpdAdmissionNotePhysicalExamAndHistoryPayload = new IpdAdmissionNotePhysicalExamAndHistoryPayload();
    const formattedDateTime=formData.admissionDate && formData.admissionTime
    ? concatLocalDateTime(formData.admissionDate,formData.admissionTime):"";

		payload.id = formData.id ?? undefined;
		payload.patient_uuid = patientUuid;
		payload.staff_uuid = staffUuid;
		payload.hospital_uuid = hospitalUuid;
		payload.admission_number = admissionNumber;
		payload.admission_date = formData.admissionDate ? formatDate(formData.admissionDate, DATE_PAYLOAD_FORMAT) : null;
		payload.admission_time = formatDate(formattedDateTime,TIME_PAYLOAD_FORMAT);
		payload.temperature = formData.vitalSignTemp ?? null;
		payload.pr = formData.vitalSignPr ?? null;
		payload.rr = formData.vitalSignRr ?? null;
		payload.bp_systolic = formData.vitalSignBpSystolic ?? null;
		payload.bp_diastolic = formData.vitalSignBpDiastolic ?? null;
		payload.chief_complaint = formData.chiefComplaint ?? null;
		payload.present_illness = formData.presentIllness ?? null;
		payload.past_history = formData.pastHistory ?? null;
		payload.patient_family_history = formData.personalHistoryAndFamilyHistory ?? null;
		payload.drug_allergy = formData.drugAndSubstanceAllergy ?? null;
		payload.pre_admission_result = formData.preAdmissionLabAndRadiologyResult ?? null;
		payload.recorded_by = formData.recordBy ?? null;
		payload.recorded_by_name = formData.recordByName ?? null;
		payload.diagnosis = formData.diagnosis
			? formData.diagnosis!.map(element => {
					const diagnosis: Diagnosis = {
						medical_code_name: element.medical_code_name!,
						// medical_code_name_id: element.medical_code_name_id!,
						// medical_parent_code_name: element.medical_parent_name!,
						// medical_parent_code_id: element.medical_parent_name_id!,
						// diagnosis_id: element.diagnosis_id!,
						diagnosis_type_id: element.diagnosis_type_id!,
						diagnosis_type_name: element.diagnosis_type_name!,
						medical_code_id: element.medical_code_id!,
						note: element.note ?? null,
						is_locked: element.is_locked ?? false,
						is_favourite: element.is_favourite ?? false
					};

					return diagnosis;
			  })
			: null;
		payload.ward_id = wardId ?? null;
		payload.room_id = roomId ?? null;
		payload.bed_id = bedId ?? null;

		return payload;
	}
}
