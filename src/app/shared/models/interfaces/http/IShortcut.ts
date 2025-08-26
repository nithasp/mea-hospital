import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IShortcut {
	idInt: number;
	title: string;
	actualText: string;
	shortcutFunctionality: IMasterData;
	recordedAt: string;
	recordedById: string;
	recordedBy: IRecordedBy;
	recordVersion: number;
	priority: number;
}
