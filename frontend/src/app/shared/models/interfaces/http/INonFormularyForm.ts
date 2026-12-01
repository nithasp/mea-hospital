import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";
import { IJavaStaff } from "./IJavaStaff";
import { IJavaPatientDetails, IJavaVisit } from "./IJavaVisit";

export interface INonFormularyForm extends Omit<IConcurrencyRequestV2, 'reason'> {
	certificate_name: IEnumV2;
	view_language: IEnumV2;
	certificate_date: string | null;
	visit_details: IJavaVisit | null;
	patient_details: IJavaPatientDetails | null;
	admission_details: IJavaPatientDetails | null;
	hospital_uuid: string;
	reason: IEnumV2;
	signed_date: string | null;
	attendee_details: IJavaStaff | null;
	attendee_date: string | null;
	attendee_time: string | null;
	attendee_signature: string | null;
	committee_member_details: IJavaStaff | null;
	committee_member_recorded_date: string | null;
	committee_member_recorded_time: string | null;
	committee_member_role: string | null;
	committee_member_signature: string | null;
	medical_director_details: IJavaStaff | null;
	medical_director_recorded_date: string | null;
	medical_director_recorded_time: string | null;
	medical_director_role: string | null;
	medical_director_signature: string | null;
	license_number: string | null;
	medication_order_items: any;
	patient_order_items_medication_list: any;
}
