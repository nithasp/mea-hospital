import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

export interface IHealthReport {
	report_type: number;
	start_date: string;
	end_date: string;
	department_id: number;
	division: number[];
	filter_by: AutoCompleteOption<any>[];
}