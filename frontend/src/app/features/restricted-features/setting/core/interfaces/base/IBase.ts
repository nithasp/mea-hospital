export interface IBase<T> {
	data: T;
	message: string | null;
}

export interface IPageableData<T> extends IPagination {
	items: Array<T>;
}

export interface ISubTableData<T> {
	items: Array<T>;
	total: number;
}

export interface IData<T> {
	items: Array<T>;
}

export interface IPagination {
	page_size: number;
	page: number;
	total_record?: number;
}

export interface IIdName {
	id: number;
	name: string;
}

export interface IDiseaseResp<T> {
	data: Array<T>;
}
