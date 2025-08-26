import { IDateRange } from "@shared/models/interfaces/base/IBase";

export interface ISuggestionReport {
	start_date: string;
	end_date: string;
	dateRange: IDateRange;

	in_suggestion: any | null;
	out_suggestion: any | null;
	// summary: boolean;
	division: number[];
	all_division: boolean;

	suggestionTypes?: any[] | null;
	permissionTypes?: any[] | null;
}
