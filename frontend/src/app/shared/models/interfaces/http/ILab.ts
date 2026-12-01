export interface Status {
	code: number;
	header: string;
	description: string;
}

export interface Investigation {
	id: number;
	title: string;
	is_active: boolean;
	created_at: string;
	updated_at: string;
}

export interface InvestigationClass {
	id: number;
	title: string;
	investigation_id: number;
	type: string;
	optional: any;
	unit: any;
	normal_range: any;
	level: any;
	instruction: any;
	turnaround: any;
	is_active: boolean;
	created_at: string;
	updated_at: string;
}

export interface ExaminationDetail {
	id: number;
	examination_id: number;
	investigation_id: number;
	class_id: number;
	priority: string;
	note: any;
	status: string;
	cancel_reason: any;
	checked_in_at: any;
	canceled_at: any;
	created_at: string;
	updated_at: string;
	investigation: Investigation;
	investigation_class: InvestigationClass;
	requester_name: string;
}

export interface PatientInvestigation {
	id: number;
	patient_id: string;
	doctor_id: string;
	patient_uuid: any;
	doctor_uuid: any;
	visit_uuid: any;
	note: any;
	visit_no: string;
	visit_type: string;
	patient_name: string;
	doctor_name: string;
	department: string;
	is_block: boolean;
	created_at: string;
	updated_at: string;
	examination_details: ExaminationDetail[];
	examination_id?: any;
	lab_class_id?: any;
	lab_item_id?: any;
	status?: any;
	severity?: any;
	canceled_reason?: any;
}

export interface Meta {
	totalItems: number;
	itemCount: number;
	itemsPerPage: number;
	totalPages: number;
	currentPage: number;
}

export interface LabResponse {
	status: Status;
	data: {
		items: LabInvestigation[];
		meta: Meta;
	};
}

export interface ApiResponse {
	status: {
		code: number;
	};
	data: any[];
}

export interface FilterItem {
	id: string | number;
	value: string;
	data: any;
}

// new interface
export interface LabInvestigation {
	id: number;
	visit_uuid: string;
	visit_type: string;
	visit_no: string;
	payer_type_id: string;
	payer_type_name: string;
	patient_uuid: string;
	patient_id: string;
	patient_name: string;
	department_uuid: string;
	department_name: string;
	note: string;
	hospital_uuid: string;
	station_uuid: string | null;
	status: string;
	created_at: string;
	updated_at: string;
	examination_details: ExaminationDetail[];
	groupLab: Record<string, LabGroup[]>;
}

export interface ExaminationDetails {
	id: number;
	doctor_uuid: string;
	doctor_name: string;
	examination_id: number;
	lab_class_id: number;
	lab_item_id: number;
	status: string;
	severity: string;
	canceled_reason: string | null;
	created_at: string;
	updated_at: string;
	lab_class: LabClass;
	lab_item: LabItem;
}

export interface LabClass {
	id: number;
	lab_class_id: string;
	title: string;
	is_active: number;
}

export interface LabItem {
	id: number;
	investigation_id: number;
	item_id: string;
	title: string;
	title_local: string | null;
	unit_english: number;
	instruction: string | null;
	is_active: number;
}

export interface LabGroup {
	detail_id: number;
	title: any;
}
