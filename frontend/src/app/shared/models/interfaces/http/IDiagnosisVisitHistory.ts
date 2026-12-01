export interface IDiagnosisVisitHistory {
	visit_uuid: string;
	visit_date: string;
	visit_type: string;
	visit_no: string;
	diagnoses: IDiagnosisHistory[];
}

export interface IDiagnosisHistory {
	created_at: string;
	updated_at: string;
	deleted_at: string;
	created_by: string;
	updated_by: string;
	deleted_by: string;
	created_by_name: string;
	updated_by_name: string;
	deleted_by_name: string;
	medical_code_name: string;
	medical_code_name_id: string;
	medical_parent_code_name: string;
	medical_parent_code_id: string;
	diagnosis_id: number;
	diagnosis_type_id: number;
	diagnosis_type_name: string;
	medical_code_id: number;
	note: string;
	is_locked: boolean;
	is_favourite: boolean;
}
