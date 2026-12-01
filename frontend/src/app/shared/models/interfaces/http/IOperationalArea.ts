import { SubUserRoleAccessViewModel } from "@shared/models/view/operational-area-view.model";

export interface IOperationalArea {
	idUlid: string;
	id: string;
	title: string;
	description: string;
	note: string;
	tiles: ISubOperationalArea[];
}

export interface ISubOperationalArea {
	idUlid: string;
	title: string;
	oaIdUlid: string;
	oaTileIdUlid: string;
	functions?: ISubOperationalArea[];
	userFunctions: IUserOperationalAreaAccess[];
	isReadAccess: boolean;
	isWriteAccess: boolean;
	isViewAccess?: boolean;
	isEditAccess?: boolean;
	isCreateAccess?: boolean;
	isSearchAccess?: boolean;
	isDeleteAccess?: boolean;
	isHideAccess?: boolean;
	isPrintAccess?: boolean;
}

export interface IUserOperationalAreaAccess {
	idInt: number;
	operationalAreaIdUlid: string;
	operationalTileIdUlid: string;
	operationalFunctionIdUlid: string;
	appUserIdUlid: string;
	isViewAccess: boolean;
	isEditAccess: boolean;
	isCreateAccess: boolean;
	isSearchAccess: boolean;
	isPrintAccess: boolean;
	isHideAccess: boolean;
	isDeleteAccess: boolean;
	operationalFunction: IOperationalAreaFunction;
}

export interface IOperationalAreaFunction {
	idUlid: string;
	title: string;
	description: any;
	note: any;
	oaIdUlid: any;
	oaTileIdUlid: string;
	recordVersion: number;
}

export interface IUserOperationalAreaAccessCount {
	userIdUlid: string;
	accessCount: number;
}

export interface IOperationalAreaAccessCount {
	count: number;
}

export class IUserRoleAccess {
	staffId: string;
  institutions: SubUserRoleAccessViewModel[];
}

export interface IUserOperationalAreaTeamAccessCount {
	Count: number;
	Institution: string;
	Team: string;
}
