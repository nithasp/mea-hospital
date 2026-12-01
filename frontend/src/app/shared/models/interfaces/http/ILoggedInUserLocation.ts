import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { ILoggedInLocation } from "@shared/models/interfaces/http/IAppUser";

export interface ILoggedInUserLocation {
	idUlid: string;
	userName: string;
	userNameType: IMasterData;
	changeSecretKeyAfterFirstLogin: boolean;
	status: boolean;
	isSecretKeyAfterFirstLoginChanged: boolean;
	isActive: boolean;
	isSuperAdmin: boolean;
	preferredLanguageCode: string;
	activeStartDT: string;
	activeEndDT: string;
	loginLocation: ILoggedInLocation;
	recordVersion: number;
}
