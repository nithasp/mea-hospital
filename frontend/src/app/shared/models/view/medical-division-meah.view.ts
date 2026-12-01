import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IMedicalDivisionMeah } from "../interfaces/http/IMedicalDivisionMeah";

export class MedicalDivisionMeahViewModel extends ConcurrencyRequestV2 {
	visit_uuid: string | null;
	visit_number: number | null;
	certificate_date: string | null;
	certificate_name: IEnumData | null;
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
  view_language:number | null;

	static mapFromViewModel(httpData: IMedicalDivisionMeah): MedicalDivisionMeahViewModel {
		let viewData = new MedicalDivisionMeahViewModel();
		viewData.id = httpData.id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.visit_number = httpData.visit_number;
		viewData.patient_id = httpData.patient_name;
		viewData.certificate_date = httpData.certificate_date;
		viewData.certificate_name = httpData.certificate_name;
		viewData.offer = httpData.offer;
		viewData.patient_name = httpData.patient_name;
		viewData.patient_name_local = httpData.patient_name_local;
		viewData.identification_number = httpData.identification_number;
		viewData.diagnosis_disease = httpData.diagnosis_disease;
		viewData.break_from = httpData.break_from;
		viewData.break_to = httpData.break_to;
		viewData.remark = httpData.remark;
		viewData.remark_local = httpData.remark_local;
		viewData.doctor_name = httpData.doctor_name;
		viewData.doctor_name_local = httpData.doctor_name_local;
		viewData.license_number = httpData.license_number;
		viewData.sick_days = httpData.sick_days;
		viewData.total_sick_days = httpData.total_sick_days;
		viewData.diagnosis_disease_local = httpData.diagnosis_disease_local;
		viewData.admission_number = httpData.admission_number;
		viewData.admission_id = httpData.admission_id;
    viewData.view_language=httpData?.view_language.id;
 
		return viewData;
	}
}
