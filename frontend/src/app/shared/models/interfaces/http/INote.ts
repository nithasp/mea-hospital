import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface INote extends IConcurrencyRequest {
	idInt: number;
	note: string;
	recordedBy: IRecordedBy;
	recordedDate: string;
	updatedBy: IRecordedBy;
	updatedAt: string;
}
