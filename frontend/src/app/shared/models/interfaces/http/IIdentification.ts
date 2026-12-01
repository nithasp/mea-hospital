import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IIdentificationInfo extends IConcurrencyRequest {
	idUlid: string;
	personDetailIdUlid: string;
	id: string;
	note: string;
	personIdentityType: IMasterData;
	documents: Array<IAttachment>;
	isOwnIdentity: boolean;
	isActive: boolean;
	isVerified: boolean;
	validFrom: string;
	validTo: string;
	personRelation: IMasterData;
	updatedBy: IRecordedBy;
}
