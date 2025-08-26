import { IMasterData } from "@shared/models/interfaces/base/IMasterData";

export interface IUserPreference {
	value: string;
	idInt: number;
	preferences: string;
	userIdUlid: string;
	moduleType: IMasterData;
}

export interface IPreference {
	isChecked?: boolean;
	fieldTitle: string;
	sortingIndex: number;
}
