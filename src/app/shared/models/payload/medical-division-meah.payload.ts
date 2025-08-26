import { formatDateTime } from '@shared/functions/date.functions';
import { MedicalDivisinMeahFormModel } from "../forms/opd-certificate-and-form.form";

export class MedicalDivisionMeahPayload {
	id: number | null;
	visit_uuid: string | null;
	visit_number: number | null;
	certificate_date: string | null;
	certificate_name: number | null;
	patient_id: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	offer: string | null;
	identification_number: string | null;
	diagnosis_disease: string | null;
	break_from: string | null;
	break_to: string | null;
	remark: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	license_number: string | null;
	sick_days: number | null;
	total_sick_days: number | null;
	remark_local: string | null;
	diagnosis_disease_local: string | null;
	admission_number: string | null;
	admission_id: number | null;
  view_language:number|null;

	static mapFromFormModel(formData: MedicalDivisinMeahFormModel,languageData:{languageId:number}): MedicalDivisionMeahPayload {
		const payload = new MedicalDivisionMeahPayload();
		payload.id = formData.id;
		payload.visit_uuid = formData.visit_uuid;
		payload.visit_number = formData.visit_number;
		payload.patient_id = formData.patient_id;
		payload.certificate_date = formData?.certificate_date ? formatDateTime(formData.certificate_date, "DD-MM-YYYY") : null;
		payload.certificate_name = formData.certificate_name;
		payload.offer = formData.offer;
		payload.patient_name = formData.patient_name;
		payload.patient_name_local = formData.patient_name_local;
		payload.identification_number = formData.identification_number;
		payload.diagnosis_disease = formData.diagnosis_disease;
		payload.break_from = formData?.break_from ? formatDateTime(formData.break_from, "DD-MM-YYYY") : null;
		payload.break_to = formData?.break_to ? formatDateTime(formData.break_to, "DD-MM-YYYY") : null;
		payload.remark = formData.remark;
		payload.remark_local = formData.remark_local;
		payload.doctor_name = formData.doctor_name;
		payload.doctor_name_local = formData.doctor_name_local;
		payload.license_number = formData.license_number;
		payload.sick_days = formData.sick_days;
		payload.total_sick_days = formData.total_sick_days;
		payload.diagnosis_disease_local = formData.diagnosis_disease_local;
		payload.admission_number = formData.admission_number;
		payload.admission_id = formData.admission_id;
    payload.view_language= languageData?.languageId;
		return payload;
	}
}
