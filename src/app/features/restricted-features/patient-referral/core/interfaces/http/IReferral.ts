import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { IEmployee } from "./IEmployee";
import { IPatient } from "./IPatient";

export interface IReferral {
	actual_paid: number;
	admitted_date: string;
	amount: number;
	citizen_id: string;
	create_date: string;
	discharged_date: string;
	employee: IEmployee;
	employee_id: string;
	forwarding_number: string;
	forwarding_person: number;
	hospital_code: string;
	hospital_id: number;
	hospital_name: string;
	hospital_type: number;
	hospital_type_text: string;
	id: number;
	issue_date: string;
	name: string;
	patient: IPatient;
	patient_type: number;
	reason: string;
	referral_type: number;
	referral_type_name: string;
	relationships: number;
	relationships_text: string;
	status_referral: number;
	status_requisition: number;
	dateRange: IDateRange;

	installments: number;
	reason_installment: string;
	is_requisition: boolean;
	requisition_id: number;
	requisition_type: number;
}
