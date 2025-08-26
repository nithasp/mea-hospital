import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface ICertificate extends IConcurrencyRequest {
	idUlid: string;
	staffIdUlid: string;
	title: string;
	number: string;
	documents: Array<IAttachment>;
	issueDate: string;
	expireDate: string;
	updatedBy: IRecordedBy;
	updatedAt: string;
}
