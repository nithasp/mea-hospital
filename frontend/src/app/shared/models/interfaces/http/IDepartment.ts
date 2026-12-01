import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IDepartment extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	title: string;
	parentMsoType: IMasterData;
	parentMsoIdUlid: string;
	msoType: IMasterData;
	msoDeptType: IMasterData;
	isActive: boolean;
	lastActiveDatetime: string;
	note: string;
	msoServiceAreas: Array<IMasterData>;
	msoSpecialities: Array<ISpeciality>;
	updatedBy?: IRecordedBy;
  costCenter: string;
}

export interface ISpeciality extends IConcurrencyRequest {
	idUlid: string;
	title: string;
	description: string;
	msoIdUlid: string;
	isActive: boolean;
	updatedBy?: IRecordedBy;
}

export interface IDepartmentSpeciality extends IConcurrencyRequest {
	msoIdUlid: string;
	msoSpecialities: Array<ISpeciality>;
}

export interface IDepartmentServiceArea extends IConcurrencyRequest {
	msoServiceAreas: Array<IMasterData>;
	msoIdUlid: string;
}

export interface IDepartmentWithOrganization extends IDepartment {
	organizationIdUlid: string;
	title_th: string;
}

export interface IDepartmentAssociationCheck {
	ScheduleMasterDepartmentAssociation: boolean;
}
