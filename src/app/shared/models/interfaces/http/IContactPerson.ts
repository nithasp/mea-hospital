import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAddress } from "@shared/models/interfaces/http/IAddress";
import { IContactType } from "@shared/models/interfaces/http/IContactType";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IContactPerson extends IConcurrencyRequest {
	id: number;
	msoIdUlid: string;
	personDetailIdUlid: string;
	employeeId: string;
	roleOrPosition: string;
	idUlid: string;
	firstName: string;
	middleName: string;
	lastName: string;
	personTitle: IMasterData;
	dob: string;
	nationality: IMasterData;
	otherNationalityLabel: string;
	gender: IMasterData;
	religion: IMasterData;
	bloodGroup: IMasterData;
	race: IMasterData;
	/* used in corp setup -> contact person */
	email: string;
	mobileNumber: string;
	phoneNumber: string;
	countryCode: string;
	mobileNumberCountryCode: string;
	phoneNumberCountryCode: string;
	socialMediaId: string;
	fax: string;

	/* used in staff management -> contact person */
	emails: IContactType[];
	phoneNumbers: IContactType[];
	socialMediaDetails: IContactType[];
	faxes: IContactType[];

	updatedBy?: IRecordedBy;
}

export interface IRelativeContactPerson extends IContactPerson, IConcurrencyRequest {
	firstName: string;
	idInt: number;
	lastName: string;
	middleName: string;
	firstName_th: string;
	lastName_th: string;
	middleName_th: string;
	mobile: string;
	mobileCountryCode: string;
	note: string;
	isPrimaryRelation: boolean;
	otherRelationLabel: string;
	personDetailIdUlid: string;
	personRelation: IMasterData;
	personRelationType: IMasterData;
	personTitle: IMasterData;
	relatedPersonIdUlid: string;
	citizenId: string;
	address: IAddress;
}
