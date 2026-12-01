import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IMedicalDivisionMeah extends IConcurrencyRequestV2 {
	id: number;
	visit_uuid: string;
	visit_number: number;
	certificate_date: string;
	certificate_name: IEnumData;
	patient_id: string;
	patient_name: string;
	patient_name_local: string;
	offer: string;
	identification_number: string;
	diagnosis_disease: string;
	break_from: string;
	break_to: string;
	remark: string;
	doctor_name: string;
	doctor_name_local: string;
	license_number: string;
	sick_days: number;
	total_sick_days: number;
	remark_local: string;
	diagnosis_disease_local: string;
	admission_number: string | null;
	admission_id: number | null;
  view_language:IEnumData
}
