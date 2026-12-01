import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAddress } from "@shared/models/interfaces/http/IAddress";
import { ICompany } from "@shared/models/interfaces/http/ICompany";
import { IContactPerson } from "@shared/models/interfaces/http/IContactPerson";
import { ISpeciality } from "@shared/models/interfaces/http/IDepartment";
import { ILicense } from "@shared/models/interfaces/http/ILicense";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IHospital extends IConcurrencyRequest {
	idUlid: string;
	logoDocIdUlid: string;
	logoPath: string;
	organizationIdUlid: string;
	id: string;
	title: string;
	title_th: string;
	note: string;
	regNo: string;
	startDate: string;
  activeStartDatetime?: string;
  activeEndDatetime?: string;
	phoneNumberCountryCode: string | null;
	phoneNumber: string | null;
	bedCapacity: number;
	email: string;
	website: string;
	socialMediaId: string;
	msoType: IMasterData;
	msoCategory: IMasterData;
	msoSize: IMasterData;
	msoDeptType: IMasterData;
	license: ILicense;
	taxId: string;
	organization: ICompany;
	contactPersons: IContactPerson[];
	addresses: IAddress[];
	specialities: ISpeciality[];
	updatedBy?: IRecordedBy;
  autoCharge: number;
  autoChargeType: string;
  autoChargeFee: string;
  isActive?: boolean;
  status?: boolean;
}

export interface IHospitalTeam {
	id: string;
	desc: string;
	name: string;
	note: string;
	xref: string;
	hospital: IHospital;
	roles: Array<IHospitalSecurityRole>;
}

export interface IHospitalSecurityRole {
	securityRoleId: string;
	securityRole: {
		id: string;
		name: string;
		isAllowRealTimeSynchronisation: boolean;
	};
	teamId: string;
}
