export interface ICommonFilters {
	search_word?: string;
	search_in?: string;
	page?: number;
	per_page?: number;
	// sort_by?: string;
	// sort_dir?: string;
	// filters?: Partial<IFilter>;
	sort?: Partial<IFilter>;
}

export interface IHealthComunityFilters extends ICommonFilters {
	group_by_status?: string;
	group_by_article_type?: string;
}

export interface IHealthTeamLogFilters extends ICommonFilters {
  max?: number;
}

export interface IEmployeeFilters extends ICommonFilters {
  word?: string;
}

export interface IHealthRewardDeliveryFilters extends ICommonFilters {
	group_by_status?: string;
}
export interface IHealthRewardHistoryFilters extends ICommonFilters {
	group_by_status?: string;
}
export interface IHealthRewardFilters extends ICommonFilters {
	group_by_status?: string;
}

export interface IReferralFilters extends ICommonFilters {
	group_by_forwarding_person?: string;
	group_by_status?: string;
	referral_type?: string;
}

export interface IHospitalFilters extends ICommonFilters {
	group_by_hospital_type?: string;
	group_by_hospital_enabled?: string;
}

export interface IReferralWelfare extends ICommonFilters {
	patient_right?: number;
	forwarding_person?: number;
}

export interface IRequisitionFilters extends ICommonFilters {
	group_by_forwarding_person?: number | string;
	group_by_relationships?: number | string;
	group_by_requisition?: number | string;
	employee_code?: string;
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
