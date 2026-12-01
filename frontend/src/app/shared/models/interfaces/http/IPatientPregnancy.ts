import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IPatientPregnancy {
	idInt: number;
	isPregnant: boolean;
	isBreastfeeding: boolean;
	gestationalAgeAt: string;
	gestationalAgeInWeeks: number;
	youngestChildAge: number;
	youngestChildAgeUnit: IMasterData;
	patientIdUlid: string;
	recordVersion?: number;
	updatedAt: string;
	updatedBy: IRecordedBy;
  isActive: number;
}
