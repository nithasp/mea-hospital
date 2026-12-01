export interface ISocialWork {
	id: number;
	accident_date: string | Date;
	accident_type: string;
	citizen_id: string;
	create_date: string | Date;
	detail: string;
	// employee_id: string;
	employee_code: string;
	location: string;
	name: string;
	reason: string;
	social_number: string;
	social_infringe_number: string;
	station: string;
	// new 18-10-2023
	forwarding_person: number;
	patient_code: string;
	status: number;
	infringe: boolean;

	division: string; // TODO: SCW16 ask BE to update add affiliation
	print_pdf: boolean;
}
