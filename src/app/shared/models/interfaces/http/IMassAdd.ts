import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";

export interface IMassBatchDetails {
	idUlid: string;
	batchSize: number;
	patientBatchType: IMasterData;
	patientBatchStatus: IMasterData;
	patientBatchDetails: IPatientBatch[];
	recordVersion: number;
}

export interface IPatientBatch {
	idInt: number;
	appointmentIdUlid: any;
	patientIdUlid: string;
	patient: IPersonMinified;
	severity: IMasterData;
	updatedAt: string;
	recordVersion: number;
}
