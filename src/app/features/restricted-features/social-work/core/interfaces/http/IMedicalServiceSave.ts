import { IDateRange } from "@shared/models/interfaces/base/IBase";

export interface IMedicalServiceSave {
	admitted_date: string;
	discharged_date: string;
	total_date: number;
	hospital_id: number;
	amount: number;
	future_amount: number;
	detail: string;
	dateRange: IDateRange;
}
