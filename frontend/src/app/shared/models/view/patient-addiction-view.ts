import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientAddiction } from "@shared/models/interfaces/http/IPatientHealthStatus";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export class PatientAddictionView {
	idInt: string;
	addictionType: IMasterData;
	addictionName: string;
	addictionFrequency: IMasterData;
	durationInYears: number;
	note: string;
	recordVersion: number;
	updatedAt: string;
	updatedBy: IRecordedBy;

	static mapFromHttpModel(httpData: IPatientAddiction): PatientAddictionView {
		const viewData = new PatientAddictionView();
		viewData.idInt = httpData.idInt;
		viewData.addictionType = httpData.addictionType;
		viewData.addictionName = httpData.title;
		viewData.addictionFrequency = httpData.addictionFrequency;
		viewData.durationInYears = httpData.durationInYears;
		viewData.note = httpData.note;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}
