import { IJavaVisit } from "./IJavaVisit";

export interface IIpdBillingPatient {
  admission_id?: number;
	patient_visit: IJavaVisit;
	ward_id: number;
	ward_name: string;
	room_id: number;
	room_no: string;
	bed_id: number;
	bed_no: string;
	admission_no: number;
	admission_ref: string;
	admit_date: string;
	discharge_date: string | null;
}
