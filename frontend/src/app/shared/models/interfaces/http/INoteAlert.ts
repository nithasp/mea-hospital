import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAppUserMinified } from "@shared/models/interfaces/http/IAppUser";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface INoteAlert extends IConcurrencyRequest {
	idUlid: string;
	note: string;
	msoDepartment: IDepartment;
	severity: IMasterData;
	patientIdUlid: string;
	onlyForCurrentVisit: boolean;
	sendToAllInstitutions: boolean;
	patientCaseIdUlid: string;
	isAcknowledge?: boolean;
	recordedAt?: string;
	recordedBy?: IAppUserMinified;
	activeStartDateTime: string;
	activeEndDateTime: string;
	createdBy?: IRecordedBy;
	changedAt?: string;
	notificationAreas: INotificationArea[];
	changedBy?: IRecordedBy;
}

export interface INotificationArea {
	idInt: number;
	alertNoteIdUlid: string;
	msoInstitutionIdUlid: string;
	msoDeptIdUlid: string;
	msoNurseStationIdUlid: string;
	recordVersion: number;
}

export interface IPatientNoteCount {
	patientIdUlid: string;
	noteCount: number;
}

export interface INoteDepartment {
	msoIdUlid: string;
	msoDeptIdUlid: string;
	parentMsoIdUlid?: string;
	idUlid?: string;
}

export interface INoteNurseStation {
	msoIdUlid: string;
	msoDeptIdUlid: string;
	msoNurseStationIdUlid: string;
	idUlid: string;
}
