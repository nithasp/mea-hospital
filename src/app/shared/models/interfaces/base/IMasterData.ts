export interface IMasterData {
	idInt: number;
	type: string;
	label: string;
	thaiLabel: string;
	personTitleSexId?: number;
	severity_type?: string;
}

export interface IMasterDataV2 {
	id_int: number;
	med_type: string;
	med_label: string;
	med_thai_label: string;
	person_title_sex_id?: number;
	severity_type?: string;
}

export interface ICommonData {
	id: string | number | boolean;
	value?: string;
	title?: string;
}
