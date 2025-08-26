import { formatLocalDate } from "@shared/functions/date.functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { ExpenseFormModel } from "../forms/expense.form";

export class ExpensePayload {
	social_id: number;
	total_date: number;
	hospital_id: number;
	hospital_name: string;
	amount: number;
	future_amount: number;
	detail: string;
	admitted_date: string;
	discharged_date: string;

	static mapFromFormModel(formData: ExpenseFormModel): ExpensePayload {
		const payload = new ExpensePayload();
		payload.total_date = formData.total_date;
		payload.hospital_id = formData.hospital_id;
		payload.hospital_name = formData.hospital_name;
		payload.amount = formData.amount;
		payload.future_amount = formData.future_amount;
		payload.detail = formData.detail;

		payload.admitted_date = formData.admitted_date ? formatLocalDate(formData.admitted_date) : "";
		payload.discharged_date = formData.discharged_date ? formatLocalDate(formData.discharged_date) : "";

		return payload;
	}

	mapDateRange(dataRange: IDateRange) {
		this.admitted_date = dataRange.begin;
		this.discharged_date = dataRange.end;
	}

	mapSocialId(socialId: number) {
		this.social_id = socialId;
	}
}
