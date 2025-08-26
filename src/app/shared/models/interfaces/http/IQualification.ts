import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";

import { IRecordedBy } from "./IRecordedBy";

export interface IQualification extends IConcurrencyRequest {
	idInt: number;
	staffIdUlid: string;
	title: string;
	passingYear: string;
	field: string;
	institutionName: string;
	degree: string;
	updatedBy: IRecordedBy;
	recordVersion: number;
}
