export interface ICommonFilters {
	search_word?: string;
	search_in?: string;
	page?: number;
	per_page?: number;
	sort?: Partial<IFilter>;
}

export interface ISocialWorkFilters extends ICommonFilters {
	group_by_forwarding_person?: string;
}

export interface ISocialWorkConsultingFilters extends ICommonFilters {
	group_by_forwarding_person?: string;
	group_by_suggestion_type?: string;
}

export interface IFilter {
	[key: string]: any;
}

export interface ISort {
	[sortBy: string]: {
		dir: "asc" | "desc" | "";
		index: number;
	};
}

export interface IPaginationFilters {
	page?: number;
	per_page?: number;
}
