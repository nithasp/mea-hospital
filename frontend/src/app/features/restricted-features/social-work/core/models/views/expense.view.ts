import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IExpense } from "../../interfaces/http/IExpense";
import { IHospital } from "../../interfaces/http/IHospital";

export class ExpenseViewModel extends ConcurrencyRequest {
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

	static mapFromHttpModel(httpData: IExpense): ExpenseViewModel {
		const viewData = new ExpenseViewModel();

		viewData.social_id = httpData.social_id;
		viewData.admitted_date = httpData.admitted_date;
		viewData.discharged_date = httpData.discharged_date;
		viewData.total_date = httpData.total_date;
		viewData.hospital_id = httpData.hospital_id;
		viewData.hospital_name = httpData.hospital_name;
		viewData.amount = httpData.amount;
		viewData.future_amount = httpData.future_amount;
		viewData.detail = httpData.detail;
		// viewData.dateRange = httpData.dateRange;
		viewData.hospital = httpData.hospital;
		viewData.id = httpData.id;
    viewData.status = httpData.status;

		return viewData;
	}
}
