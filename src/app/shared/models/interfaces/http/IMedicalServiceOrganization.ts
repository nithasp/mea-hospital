import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";

export interface IMedicalServiceOrganization extends IConcurrencyRequest {
	idUlid: string;
	organizationIdUlid: string;
	id: string;
	title: string;
	msoType: IMasterData;
	title_th: string;
}
