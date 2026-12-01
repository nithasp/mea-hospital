import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IBuilding } from "@shared/models/interfaces/http/IBuilding";
import { ICompany } from "@shared/models/interfaces/http/ICompany";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IFloor extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	msoIdUlid: string;
	parentMsoLocationIdUlid: string;
	title: string;
	description: string;
	note: string;
	locationType: IMasterData;
	building?: IBuilding;
	medicalServiceOrg?: ICompany;
	updatedBy?: IRecordedBy;
}
