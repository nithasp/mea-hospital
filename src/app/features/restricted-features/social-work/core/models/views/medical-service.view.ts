import { formatLocalDate } from "@shared/functions/date.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IDropdownItem } from "../../interfaces/http/IDropdownItem";
import { IMedicalService } from "../../interfaces/http/IMedicalService";

export class MedicalServiceViewModel extends ConcurrencyRequest {
	admitted_date: string | Date;
	amount: number;
	detail: string;
	discharged_date: string | Date;
	future_amount: number;
	hospital: IDropdownItem;
	id: number;
	status: number;
	total_date: number;
	static mapFromHttpModel(httpData: IMedicalService): MedicalServiceViewModel {
		const viewData = new MedicalServiceViewModel();

		viewData.admitted_date = httpData.admitted_date ? formatLocalDate(httpData.admitted_date) : "";
		viewData.amount = httpData.amount;
		viewData.detail = httpData.detail;
		viewData.discharged_date = httpData.discharged_date ? formatLocalDate(httpData.discharged_date) : "";
		viewData.future_amount = httpData.future_amount;
		viewData.hospital = httpData.hospital;
		viewData.id = httpData.id;
		viewData.status = httpData.status;
		viewData.total_date = httpData.total_date;

		return viewData;
	}
}
