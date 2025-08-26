import { IPatientCondition } from "../interfaces/http/IPatientCondition";

export class RadiologyItemItemViewModal {
	id: number;
	item_name_english: string;
	item_name_local: string;
	search_keyword: string[];
	updated_by_name: string;
	updated_at: string;
}

export class LabResultModal {
	patient_condition_id: number[];
	patient_condition_obj: IPatientCondition;
	normal_range_low: number;
	normal_range_high: number;
	critical_range_low: number;
	critical_range_high: number;
	diff_value: number;
	possible_value: string[];
	abnormal_value: string[];
	critical_value: string[];
	lab_result_id: number;
}
