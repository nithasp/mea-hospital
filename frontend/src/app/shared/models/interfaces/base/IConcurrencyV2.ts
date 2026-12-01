export interface IConcurrencyRequestV2 {
	id: number;
	is_active: number;
	reason?: string[];
	status?: string;
	created_at: string;
	created_by: string;
	created_by_name: string;
	updated_at?: string;
	updated_by?: string;
	updated_by_name?: string;
	deleted_at?: string;
	deleted_by?: string;
	deleted_by_name?: string;
}
