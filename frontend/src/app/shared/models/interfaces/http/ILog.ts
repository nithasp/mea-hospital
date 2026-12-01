import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAppUserMinified } from "@shared/models/interfaces/http/IAppUser";
import { Person } from "@shared/models/view/person.view";

import { IPatient } from "./IPatient";
import { IPersonDetail } from "./IPersonDetail";
import { IRecordedBy } from "./IRecordedBy";

export interface ILog extends IConcurrencyRequest {
	idInt: number;
	alertNoteIdUlid: string;
	changedAt: string;
	recordedAt?: string;
	changedBy: IAppUserMinified;
	changedData: IChangedData[];
	recordedBy?: IRecordedBy;
	logs?: IChangedData[];
	idUlid: string;
	appUserIdUlid: string;
	patient: IPersonDetail;
}

export interface IChangedData {
	idInt: number;
	updatedArea?: string;
	fieldName: string;
	oldValue: string | IMasterData;
	newValue: string | IMasterData;
	changedInfo?: string;
	subPatientIdUlid?: string;
	mainPatientIdUlid?: string;
	subPatient: Person;
	mainPatient: Person;
	recordedAt: string;
	recordedBy: Person;
}

export interface IMergePatientLogs extends ILog {
	subPatientIdUlid: string;
	subPatient: IPatient;
	mainPatient: IPatient;
	mainPatientIdUlid: string;
	mergeStatus: IMasterData;
}
