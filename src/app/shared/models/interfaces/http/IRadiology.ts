export interface Status {
	code: number;
	header: string;
	description: string;
}

export interface Modality {
	id: number;
	title: string;
	is_active: boolean;
	created_at: string;
	updated_at: string;
}

export interface Procedure {
	id: number;
	title: string;
	instruction: string;
	modality_id: number;
	is_active: boolean;
	created_at: string;
	updated_at: string;
}

export interface ModalityInvestigation {
	id: number; // item_ids
	examination_id: number;
	modality_id: number;
	procedure_id: number;
	priority: string;
	note: string | null;
	status: string;
	cancel_reason: string | null;
	checked_in_at: string | null;
	canceled_at: string | null;
	created_at: string;
	updated_at: string;
	modality: Modality;
	procedure: Procedure;
}

export interface PatientInvestigation {
	examinations: any;
	id: number; // item_ids
	patient_id: number;
	doctor_id: number;
	severity: string;
	visit_no: string;
	visit_type: string;
	patient_name: string;
	doctor_name: string;
	department: string;
	created_at: string;
	updated_at: string;
	examination_details: ModalityInvestigation[];
	all_check_in: boolean;
	payer_type: string;
}

export interface Meta {
	totalItems: number;
	itemCount: number;
	itemsPerPage: number;
	totalPages: number;
	currentPage: number;
}

export interface RadiologyResponse {
	status: Status;
	data: {
		items: PatientInvestigation[];
		meta: Meta;
	};
}
