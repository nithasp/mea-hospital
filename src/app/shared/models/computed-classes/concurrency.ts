import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export class ConcurrencyRequest implements IConcurrencyRequest {
	recordVersion?: number;
	updatedAt?: string;
	updatedBy?: IRecordedBy;
}
