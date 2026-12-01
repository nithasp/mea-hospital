import { ICommonData, IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatient } from "@shared/models/interfaces/http/IPatient";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IPatientFamilyHistory {
	idUlid: string;
	id: string;
	title: string;
	patientFamilyHistoryDetails: Array<PatientFamilyHistoryDetail>;
	patientIdUlid: string;
	patientRelation: IMasterData;
	note: string;
	diseaseOfFather: Array<ICommonData>;
	diseaseOfMother: Array<ICommonData>;
	diseaseOfSiblings: Array<ICommonData>;
	diseaseOfOther: Array<ICommonData>;
	recordVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;
}

export interface PatientFamilyHistoryDetail {
	idInt: string;
	id: string;
	title: string;
	note: string;
	patientFamilyHistoryIdUlid: string;
	patientRelation: IMasterData;
	patientIdUlid: string;
	patient: IPatient;
	recordVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;
}
