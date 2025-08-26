import { Observable } from "rxjs";

import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IEnumData } from "@shared/models/interfaces/http/IEnumData";
import { IBaseV2 } from "./IBaseV2";

export interface IBase<T> {
	data: T;
	message: string | null;
}

export interface IPageableData<T> extends IPagination {
	items: Array<T>;
}

export interface IData<T> {
	items: Array<T>;
}

export interface IPagination {
	currentItemCount: number;
	itemsPerPage: number;
	pageIndex: number;
	totalItems?: number;
}

export interface IRecordCount {
	count: number;
}

export interface IActionStatus {
	status: boolean;
}

export interface IDateRange {
	begin: string;
	end: string;
}

export interface IKeyValue {
	id: string | number;
	value: any;
}

export interface ITranslationKeyValue {
	id: string | number;
	value: Observable<string>;
}

export interface IDeletableEntity<T, R> {
	items: Array<T>;
	deletedItems: Array<R>;
}

export interface IEntity {
	idUlid: string;
	title: string;
	thaiTitle: string;
	zipcode: string;
}

export interface IMasterCache {
	[key: string]: IPageableData<IMasterData>;
}

export interface IEnumCache {
  [enumType: string]: IBaseV2<Array<IEnumData>>;
}
