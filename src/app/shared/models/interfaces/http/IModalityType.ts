export interface IModalityType {
	created_at: string;
	updated_at: string;
	deleted_at?: string;
	created_by: string;
	updated_by: string;
	deleted_by?: string;
	created_by_name: string;
	updated_by_name: string;
	deleted_by_name: string;
	id: number;
	modality_id: string;
	modality_name: string;
	modality_desc: string;
	connect_to_ris: string;
	ris_code: string;
	module?: string;
	type?: string;
	is_active: number;
}
