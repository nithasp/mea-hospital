import { IPatientSurgeryHistory } from "@shared/models/interfaces/http/IPatientHealthStatus";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export class PatientSurgeryHistoryView {
	idInt: string;
	title: string;
	month: number;
	year: number;
	recordVersion: number;
	updatedAt: string;
	updatedBy: IRecordedBy;

	static mapFromHttpModel(httpData: IPatientSurgeryHistory): PatientSurgeryHistoryView {
		const viewData = new PatientSurgeryHistoryView();
		viewData.idInt = httpData.idInt;
		viewData.title = httpData.title;
		viewData.month = httpData.month;
		viewData.year = httpData.year;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;

		return viewData;
	}
}
