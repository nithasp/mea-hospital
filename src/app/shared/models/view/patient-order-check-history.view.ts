import { IPatientOrderCheckHistory } from "../interfaces/http/IPatientOrderCheckHistory";

export class PatientOrderCheckHistoryViewModel {
	notify: boolean;
	notify_message: string;
	notify_type: number;
	order_date: string;
	alert_type?: string;
	order_reason?: string;

	static mapFromHttpModel(httpData: IPatientOrderCheckHistory): PatientOrderCheckHistoryViewModel {
		const viewData = new PatientOrderCheckHistoryViewModel();

		viewData.notify = httpData.notify;
		viewData.notify_message = httpData.notify_message;
		viewData.notify_type = httpData.notify_type;
		viewData.order_date = httpData.order_date;
		viewData.alert_type = httpData.alert_type;
		viewData.order_reason = httpData.order_reason;

		return viewData;
	}
}
