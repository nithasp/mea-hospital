import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientVaccination } from "@shared/models/interfaces/http/IPatientHealthStatus";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export class PatientVaccinationView {
	idInt: string;
	id: string;
	vaccineName: string;
	batchNum: string;
	dose: number;
	vaccinationRoute: IMasterData;
	age: number;
	vaccinatedAt: string;
	vaccinationSource: IMasterData;
	vaccinatedBy: string;
	note: string;
	recordVersion: number;
	updatedAt: string;
	updatedBy: IRecordedBy;

	static mapFromHttpModel(httpData: IPatientVaccination): PatientVaccinationView {
		const viewData = new PatientVaccinationView();
		viewData.idInt = httpData.idInt;
		viewData.vaccineName = httpData.vaccineName;
		viewData.batchNum = httpData.batchNum;
		viewData.dose = httpData.dose;
		viewData.vaccinationRoute = httpData.vaccinationRoute;
		viewData.age = httpData.age;
		viewData.vaccinatedAt = httpData.vaccinatedAt;
		viewData.vaccinationSource = httpData.vaccinationSource;
		viewData.vaccinatedBy = httpData.vaccinatedBy;
		viewData.note = httpData.note;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}
