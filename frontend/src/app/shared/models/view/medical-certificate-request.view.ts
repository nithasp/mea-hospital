import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { MedicalCertificateRequestFormModel } from "../forms/opd-certificate-and-form.form";
import { IMedicalCertificateRequest } from "../interfaces/http/medical-certificate-request";
 
export class MedicalCertificateRequestViewModel extends ConcurrencyRequestV2 {
  certificate_name: any | null;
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
  view_language : number | null;
 
  static mapFromViewModel(httpData: IMedicalCertificateRequest): MedicalCertificateRequestFormModel {
    let viewData = new MedicalCertificateRequestFormModel();
    viewData.id = httpData.id;
    viewData.certificate_name = httpData.certificate_name;
    viewData.patient_id = httpData.patient_id;
    viewData.patient_name = httpData.patient_name;
    viewData.patient_name_local = httpData.patient_name_local;
    viewData.visit_uuid = httpData.visit_uuid;
    viewData.visit_number = httpData.visit_number;
    viewData.date_of_writing = httpData.date_of_writing;
    viewData.doctor_name = httpData.doctor_name;
    viewData.doctor_name_local = httpData.doctor_name_local;
    viewData.professional_number = httpData.professional_number;
    viewData.visit_date = httpData.visit_date;
    viewData.diagnosis_disease = httpData.diagnosis_disease;
    viewData.diagnosis_disease_local = httpData.diagnosis_disease_local;
    viewData.surgery_details_local = httpData.surgery_details_local;
    viewData.surgery_details = httpData.surgery_details;
    viewData.examination_service = httpData.examination_service;
    viewData.examination_service_date = httpData.examination_service_date;
    viewData.admitted = httpData.admitted;
    viewData.admitted_days = httpData.admitted_days;
    viewData.admitted_from = httpData.admitted_from;
    viewData.admitted_to = httpData.admitted_to;
    viewData.break_details = httpData.break_details;
    viewData.break_days = httpData.break_days;
    viewData.break_from = httpData.break_from;
    viewData.break_to = httpData.break_to;
    viewData.other = httpData.other;
    viewData.other_details = httpData.other_details;
    viewData.other_details_local = httpData.other_details_local;
    viewData.time = httpData.time;
    viewData.admission_number = httpData.admission_number;
    viewData.admission_id = httpData.admission_id;
    viewData.view_language = httpData.view_language.id;
    return viewData;
  }
}
 