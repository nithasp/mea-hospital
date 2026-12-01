import { formatLocalDate, formatTime, formatDate, parseDate, isValidDateFormat } from "@shared/functions/date.functions";

import { MedicalCertificateRequestFormModel } from "../forms/opd-certificate-and-form.form";

export class MedicalCertificateRequestPayload {
	id: number | null;
	certificate_name: number | null;
	patient_id: string | null;
  patient_name: string | null;
	patient_name_local: string | null;
	visit_uuid: string | null;
	visit_number: number | null;
	date_of_writing: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	professional_number: string | null;
	visit_date: string | null;
	diagnosis_disease: string | null;
	diagnosis_disease_local: string | null;
	surgery_details_local: string | null;
	surgery_details: string | null;
	examination_service: number | null;
	examination_service_date: string | null;
	admitted: number | null;
	admitted_days: number | null;
	admitted_from: string | null;
	admitted_to: string | null;
	break_details: number | null;
	break_days: number | null;
	break_from: string | null;
	break_to: string | null;
	other: number | null;
	other_details: string | null;
	other_details_local: string | null;
	time: string | null;
	admission_number: string | null;
	admission_id: number | null;
  view_language:number | null;

	static mapFromViewModel(formData: MedicalCertificateRequestFormModel, languageData:{languageId:number}): MedicalCertificateRequestPayload {
		const formattedExaminationServiceDate = formatLocalDate(formData.examination_service_date as string, "DD-MM-YYYY");
		const formattedExaminationServiceTime = formatTime(formData.time as string);

    function getFormattedDate(curDate: string | null): string | null {
      if(curDate && isValidDateFormat(curDate, 'YYYY-MM-DD')) {
        return formatDate(curDate, 'DD-MM-YYYY');
      } else if(curDate && isValidDateFormat(curDate,'DD-MM-YYYY')) {
        return curDate;
      }

      return null;
    }

		let payload = new MedicalCertificateRequestFormModel();
		payload.id = formData.id;
		payload.certificate_name = formData.certificate_name;
		payload.patient_id = formData.patient_id;
    payload.patient_name = formData.patient_name;
		payload.patient_name_local = formData.patient_name_local;
		payload.visit_uuid = formData.visit_uuid;
		payload.visit_number = formData.visit_number;
		payload.date_of_writing =  formData?.date_of_writing ? formatDate(formData.date_of_writing,'DD-MM-YYYY') : null,
		payload.doctor_name = formData.doctor_name;
		payload.doctor_name_local = formData.doctor_name_local;
		payload.professional_number = formData.professional_number;
		payload.visit_date = formData.visit_date;
		payload.diagnosis_disease = formData.diagnosis_disease;
		payload.diagnosis_disease_local = formData.diagnosis_disease_local;
		payload.surgery_details_local = formData.surgery_details_local;
		payload.surgery_details = formData.surgery_details;
		payload.examination_service = formData.examination_service;
		payload.examination_service_date = `${formattedExaminationServiceDate + " " + formattedExaminationServiceTime}`;
		payload.admitted = formData.admitted;
		payload.admitted_days = formData.admitted_days;
    payload.admitted_from = getFormattedDate(formData.admitted_from);
    payload.admitted_to = getFormattedDate(formData.admitted_to);
		payload.break_details = formData.break_details;
		payload.break_days = formData.break_days;
		payload.break_from = getFormattedDate(formData.break_from);
    payload.break_to = getFormattedDate(formData.break_to);
		payload.other = formData.other;
		payload.other_details = formData.other_details;
		payload.other_details_local = formData.other_details_local;
		payload.admission_number = formData.admission_number;
		payload.admission_id = formData.admission_id;
    payload.view_language = languageData?.languageId
		return payload;
	}
}
