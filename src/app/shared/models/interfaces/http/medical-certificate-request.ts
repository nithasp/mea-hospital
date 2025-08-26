import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IMedicalCertificateRequest extends IConcurrencyRequestV2 {
	certificate_name: number |any;
	patient_id: string;
  patient_name: string;
	patient_name_local: string;
	visit_uuid: string;
	visit_number: number;
	date_of_writing: string;
	doctor_name: string;
	doctor_name_local: string;
	professional_number: string;
	visit_date: string;
	diagnosis_disease: string;
	diagnosis_disease_local: string;
	surgery_details_local: string;
	surgery_details: string;
	examination_service: number;
	examination_service_date: string;
	admitted: number;
	admitted_days: number;
	admitted_from: string;
	admitted_to: string;
	break_details: number;
	break_days: number;
	break_from: string;
	break_to: string;
	other: number;
	other_details: string;
	other_details_local: string;
	time: string;
	admission_number: string | null;
	admission_id: number | null;
  view_language:{id:number,name:string}
}
