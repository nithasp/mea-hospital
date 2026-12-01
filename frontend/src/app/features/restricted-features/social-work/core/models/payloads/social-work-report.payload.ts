import { formatLocalDate } from "@shared/functions/date.functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { SocialWorkReportFormModel } from "../forms/social-work-report.form";

export class SocialWorkReportPayload {
	start_date: string;
	end_date: string;
	// dateRange: IDateRange;
	in_suggestion: any | null;
	out_suggestion: any | null;
	division: number[];
	all_division: boolean;
	// summary: boolean;

	static mapFromFormModel(formData: SocialWorkReportFormModel): SocialWorkReportPayload {
		const payload = new SocialWorkReportPayload();

		payload.division = formData.division;
		payload.all_division = formData.all_division;
		payload.in_suggestion = formData.in_suggestion;
		payload.out_suggestion = formData.out_suggestion;
		// payload.summary = formData.summary;

		payload.start_date = formData.start_date ? formatLocalDate(formData.start_date) : "";
		payload.end_date = formData.end_date ? formatLocalDate(formData.end_date) : "";
		return payload;
	}

	mapDateRange(dataRange: IDateRange) {
		this.start_date = dataRange.begin;
		this.end_date = dataRange.end;
	}

	mapTypesOption(suggestionTypes: any[] | null, permissionTypes?: any[] | null) {
		if (suggestionTypes && suggestionTypes.length > 0) {
			suggestionTypes.forEach(item => {
				if (item === 1) this.in_suggestion = permissionTypes ? permissionTypes : null;
				if (item === 2) this.out_suggestion = permissionTypes ? permissionTypes : null;
			});
		} else {
			this.in_suggestion = null;
			this.out_suggestion = null;
		}
	}
}
