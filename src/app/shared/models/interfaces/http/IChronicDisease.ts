import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IChronicDisease {
	idInt: string;
	id: string;
	month: number;
	year: number;
	patientIdUlid: string;
	recordVersion: number;
	code: string;
	title: string;
	duration: string;
	codeType: IMasterData;
	note: string;
	updatedAt: string;
	updatedBy: IRecordedBy;
}
