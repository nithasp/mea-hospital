export interface IIncomingPrListComboFilter {
	exact_date: string | null;
	date_range: IDateRange | null;
	stock_id: number | null;
	cost_center: string | null;
	pr_type: IEnumCheckbox[];
	pr_status?: IEnumCheckbox[];
	inventory_type: IEnumCheckbox[];
	priority: IEnumCheckbox[];
}

export interface IEnumCheckbox {
	label: string;
	value: number;
	checked: boolean;
}

export interface IDateRange {
	begin: string;
	end: string;
}
