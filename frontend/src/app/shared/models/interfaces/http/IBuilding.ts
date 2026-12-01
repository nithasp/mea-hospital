import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { ICompany } from "@shared/models/interfaces/http/ICompany";
import { IFloor } from "@shared/models/interfaces/http/IFloor";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IBuilding extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	msoIdUlid: string;
	title: string;
	description: string;
	note: string;
	locationType: IMasterData;
	medicalServiceOrg?: ICompany;
	floors?: IFloor[];
	updatedBy?: IRecordedBy;
}
