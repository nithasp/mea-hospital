import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { VitalsView } from "@shared/models/view/vitals.view";

export interface IVitalBase {
	id: string;
	idUlid: string;
	note?: string;
	vitals: IVital[];
	recordedDate: string;
	recordedTime: string;
	recordedBy: IRecordedBy;
}

export interface IVital {
	id: number;
	vitalType: IMasterData;
	vitalUnit: IMasterData;
	vitalValue: string;
	patientMedicalDataIdUlid: string;
}

export interface INurseNote {
	id: string;
	note: string;
	noteType: IMasterData;
	patientMedicalDataIdUlid: any;
	attachments: IAttachment[];
}

export interface ICommonNote {
	id: string;
	note: string;
	noteType: IMasterData;
	patientMedicalDataIdUlid: string;
	attachments: IAttachment[];
	updatedBy: IRecordedBy;
	updatedAt: string;
}

export interface IVitalComputedFormData {
	groupId: string;
	idUlid: string;
	vitalData: VitalsView;
}
