import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IDeclarationCertificateRequest } from "../interfaces/http/IDeclarationCertificateRequest";

export class DeclarationCertificateRequestViewModel extends ConcurrencyRequestV2 {
	visit_uuid: string | null;
	surgery: number | null;
	procedure_option: number | null;
	diagnosis: number | null;
	immediate_pain_relief: number | null;
	intubation_ventilator: number | null;
	saline_blood: number | null;
	life_support: number | null;
	pierce_throat: number | null;
	dialysis: number | null;
	blood_pressure_heart_contraction_medication: number | null;
	age: number | null;
	has_identification_number: number | null;
	sign_name: number | null;
	surgery_details_local: string | null;
	procedure_details_local: string | null;
	diagnosis_details_local: string | null;
	other_intention_local: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	other_identification_number: string | null;
	other_identification_number_local: string | null;
	identification_card_number: string | null;
	identification_card_number_local: string | null;
	affiliation: string | null;
	affiliation_local: string | null;
	admission_number: string | null;
	admission_id: number | null;
  view_language:number|null;
	static mapFromViewModel(httpData: IDeclarationCertificateRequest,languageData:{id:number,name:string}): DeclarationCertificateRequestViewModel {
		let viewData = new DeclarationCertificateRequestViewModel();
    viewData.id = httpData.id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.surgery = httpData.surgery;
		viewData.procedure_option = httpData.procedure_option;
		viewData.diagnosis = httpData.diagnosis;
		viewData.immediate_pain_relief = httpData.immediate_pain_relief;
		viewData.intubation_ventilator = httpData.intubation_ventilator;
		viewData.saline_blood = httpData.saline_blood;
		viewData.life_support = httpData.life_support;
		viewData.pierce_throat = httpData.pierce_throat;
		viewData.dialysis = httpData.dialysis;
		viewData.blood_pressure_heart_contraction_medication = httpData.blood_pressure_heart_contraction_medication;
		viewData.age = httpData.age;
		viewData.has_identification_number = httpData.has_identification_number;
		viewData.sign_name = httpData.sign_name;
		viewData.surgery_details_local = httpData.surgery_details_local;
		viewData.procedure_details_local = httpData.procedure_details_local;
		viewData.diagnosis_details_local = httpData.diagnosis_details_local;
		viewData.other_intention_local = httpData.other_intention_local;
		viewData.patient_name = httpData.patient_name;
		viewData.patient_name_local = httpData.patient_name_local;
		viewData.other_identification_number = httpData.other_identification_number;
		viewData.other_identification_number_local = httpData.other_identification_number_local;
		viewData.identification_card_number = httpData.identification_card_number;
		viewData.identification_card_number_local = httpData.identification_card_number_local;
		viewData.affiliation = httpData.affiliation;
		viewData.affiliation_local = httpData.affiliation_local;
		viewData.admission_number = httpData.admission_number;
		viewData.admission_id = httpData.admission_id;
    viewData.view_language =languageData.id;

		return viewData;
	}
}
