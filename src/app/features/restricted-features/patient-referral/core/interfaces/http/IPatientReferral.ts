export interface IPatientReferral {
	id: string;
	admitted_date: string;
	amount: number;
	citizen_id: string;
	create_date: string;
	discharged_date: string;
	employee_id: string;
	forwarding_person: number;
	forwarding_number: string;
	hospital_name: string;
	hospital_type: string;
	hospital_type_text: string;
	issue_date: string;
	name: string;
	reason: string;
	status_referral: number;
	status_requisition: number;
	is_requisition: boolean;
	admin_created: string;
	referral_type: number;
}
