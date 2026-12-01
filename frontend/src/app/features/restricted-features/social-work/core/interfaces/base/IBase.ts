export interface IBase<T> {
	data: T;
	message: string | null;
}

export interface ISubTableData<T> {
	items: Array<T>;
	total: number;
}

export interface ISubTableDataV2<T> {
	items: Array<T>;
	total_record: number;
}

export interface IPageableData<T> extends IPagination {
	items: Array<T>;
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
