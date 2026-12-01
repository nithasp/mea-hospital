import { ReportEnum } from "@shared/enums/report.enum";
import { formatLocalDate } from "@shared/functions/date.functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { ReferralReportFormModel } from "../forms/referral-report.form";

export class ReferralReportPayload {
	start_date: string;
	end_date: string;
	// dateRange: IDateRange;
	referral: number[] | null;
	dialysis: number[] | null;
	accident: number[] | null;
	division: number[];
	all_division: boolean;

	// summary?: number | null;
	// all?: number | null;
	// by_division?: number | null;

	format: ReportEnum;

	in_suggestion: any | null; // for SocialWork-report Type
	out_suggestion: any | null; // for SocialWork-report Type

	static mapFromFormModel(formData: ReferralReportFormModel): ReferralReportPayload {
		const payload = new ReferralReportPayload();

		payload.division = formData.division;
		payload.all_division = formData.all_division;
		payload.referral = formData.referral;
		payload.dialysis = formData.dialysis;
		payload.accident = formData.accident;
		// payload.summary = formData.summary;
		// payload.all = formData.all;
		// payload.by_division = formData.by_division;

		payload.start_date = formData.start_date ? formatLocalDate(formData.start_date) : "";
		payload.end_date = formData.end_date ? formatLocalDate(formData.end_date) : "";
		payload.format = formData.format;

		payload.in_suggestion = formData.in_suggestion; // for SocialWork-report Type
		payload.out_suggestion = formData.out_suggestion; // for SocialWork-report Type
		return payload;
	}

	mapDateRange(dataRange: IDateRange) {
		this.start_date = dataRange.begin;
		this.end_date = dataRange.end;
	}

	mapTypesOption(referralTypes: any[] | null, permissionTypes?: any[] | null) {
		if (referralTypes && referralTypes.length > 0) {
			referralTypes.forEach(item => {
				if (item === 1) this.referral = permissionTypes ? permissionTypes : null;
				if (item === 2) this.accident = permissionTypes ? permissionTypes : null;
				if (item === 3) this.dialysis = permissionTypes ? permissionTypes : null;
			});
		} else {
			this.referral = null;
			this.dialysis = null;
			this.accident = null;
		}
	}
}
