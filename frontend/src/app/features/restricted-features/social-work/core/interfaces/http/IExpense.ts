import { IHospital } from "./IHospital";

export interface IExpense {
	social_id: number;
	admitted_date: string;
	discharged_date: string;
	total_date: number;
	hospital_id: number;
	hospital_name: string;
	amount: number;
	future_amount: number;
	detail: string;
	// dateRange: IDateRange;
	hospital: IHospital;
	id: number;
  status: number;
}
