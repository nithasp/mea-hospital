import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IContactType extends IConcurrencyRequest {
	idInt: number;

	/* email fields */
	email: string;

	/* phone number field */
	countryCode: string;
	phoneNumber: string;
	phoneType: IMasterData;
	phoneExtension: string;

	/* fax field */
	fax: string;

	/* social media fields */
	id: string;
	socialMediaType: IMasterData;

	contactType: IMasterData;
	isActive: boolean;
	isPriorityContact: boolean;
	updatedBy: IRecordedBy;
}
