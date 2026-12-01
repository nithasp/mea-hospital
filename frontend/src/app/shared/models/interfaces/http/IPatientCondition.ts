export interface IPatientCondition {
	id: number;
	value?: string;
	type?: string;
	patient_condition_id: string;
	patient_condition_detail: string;
	sex: string;
	age_range_start: number;
	age_unit_start: string;
	age_range_end: number;
	age_unit_end: string;
	other: string;
	is_active: number;
	created_at: string;
	updated_at: string;
	delete_at: string;
	created_by: number;
	updated_by: number;
	deleted_by: number;
}
