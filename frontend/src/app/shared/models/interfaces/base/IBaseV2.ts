export interface IBaseV2<T> {
	status: IStatusV2;
	data: T;
}

export interface IStatusV2 {
	code: string;
	header: string;
	description: string;
}

export interface IDataV2<T> extends IPageRecordsV2 {
	content: Array<T>;
	pageable: IPageableV2;
	sort: ISortV2;
}

export interface IPageRecordsV2 {
	last: boolean;
	total_pages: number;
	total_elements: number;
	size: number;
	number: number;
	first: boolean;
	number_of_elements: number;
	empty: boolean;
}

export interface IPageableV2 {
	offset: number;
	page_number: number;
	page_size: number;
	paged: boolean;
	unpaged: boolean;
	sort: ISortV2;
}

export interface ISortV2 {
	empty: boolean;
	sorted: boolean;
	unsorted: boolean;
}
