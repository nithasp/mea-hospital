import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";

export interface ISeedConfiguration extends IConcurrencyRequest {
	idUlid: string;
	title: string;
	templateIdConfiguration: string;
	displayIdConfiguration: string;
	systemTagType: IMasterData;
	isControlledSystemTag: boolean;
	startValue: number;
	endValue: number;
	prefix: string;
	separator: string;
	incrementBy: number;
	isReset: boolean;
	isOverLimitRunningId: boolean;
	isActive: boolean;
	resetFrequency: number;
	resetFrequencyUnit: IMasterData;
	resetTimeHour: number;
	startDateTime: string;
	endDateTime: string;
	organizationIdUlid: string;
}
