import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";

export interface IConfiguration extends IConcurrencyRequest {
	idUlid: string;
	staffAttributeValue: string;
	staffAttributeTypeLabel: string;
	msoConfigurationType: IMasterData;
	configurationValue: string;
	msoIdUlid: string;
	displayIndex: string | null;
	isDefaultValue: boolean;
}
