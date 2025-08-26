import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';

export interface IProsetheticCertificateRequest extends IConcurrencyRequestV2 {
	patient_id: string;
	patient_name: string;
	patient_name_local: string;
	visit_uuid: string;
	visit_number: number;
	doctor_name: string;
	doctor_name_local: string;
	professional_number: string;
	diagnosis_disease: string;
	diagnosis_disease_local: string;
	medication_required: number;
	blood_required: number;
	nutrition_required: number;
	oxygen_required: number;
	prosthetic_organ_required: number;
	lenses_required: number;
	other_required: number;
	other_details: string;
	other_details_local: string;
	lab_examination: number;
	xray_examination: number;
	service_area_a: string;
	service_area_b: string;
	service_area_c: string;
	service_area_d: string;
	service_area_alocal: string;
	service_area_blocal: string;
	service_area_clocal: string;
	service_area_dlocal: string;
	certificate_name: number | null;
	admission_number: string | null;
	admission_id: number | null;
  languageId:number|null;
  view_language:IEnumData;
}
