export interface IMedicalCodeChild {
	id: number;
	code_id: string;
	master_code_id: number;
	master_code_name?: string;
	is_active: number;
	english_name: string;
	regional_name: string;
	keywords: Array<any>;
	large_category: string;
	medium_category: string;
	chronic_disease_id: number;
	chronic_disease_name?: string;
	updated_at: string;
	updated_by: string;
	updated_by_name: string;
	reason?: string[];
	status?: string;
}
