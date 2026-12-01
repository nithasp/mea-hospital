import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IDeclarationCertificateRequest extends IConcurrencyRequestV2 {
	visit_uuid: string;
	surgery: number;
	procedure_option: number;
	diagnosis: number;
	immediate_pain_relief: number;
	intubation_ventilator: number;
	saline_blood: number;
	life_support: number;
	pierce_throat: number;
	dialysis: number;
	blood_pressure_heart_contraction_medication: number;
	age: number;
	has_identification_number: number;
	sign_name: number;
	surgery_details_local: string;
	procedure_details_local: string;
	diagnosis_details_local: string;
	other_intention_local: string;
	patient_name: string;
	patient_name_local: string;
	other_identification_number: string;
	other_identification_number_local: string;
	identification_card_number: string;
	identification_card_number_local: string;
	affiliation: string;
	affiliation_local: string;
	admission_number: string | null;
	admission_id: number | null;
}
