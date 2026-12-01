export interface IReferralByPatient {
	create_date: string;
	employee_id: number;
	forwarding_person: ForwardingPerson;
	forwarding_number: string;
	id: number;
	issue_date: string;
	name: string;
	relationships: string;
	relationships_text: string;
	status_referral: number;
	status_requisition: number;
	is_requisition: boolean;
	requisition_id: number;
	requisition_type: number;

	referral_type: number;
	referral_type_name: string;
}

export interface ForwardingPerson {
	id: number;
	name: string;
}
