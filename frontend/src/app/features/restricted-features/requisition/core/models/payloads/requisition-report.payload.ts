import { IReportSubData } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IReferralReport";

import { ReportEnum } from "@shared/enums/report.enum";
import { formatLocalDate } from "@shared/functions/date.functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { RequisitionReportFormModel } from "../forms/requisition-report.form";

export class RequisitionReportPayload {
	start_date: string;
	end_date: string;
	// dateRange: IDateRange;
	referral: IReportSubData[] | null;
	dialysis: IReportSubData[] | null;
	accident: IReportSubData[] | null;
	division: number;

	// summary?: number | null;
	// all?: number | null;
	// by_division?: number | null;

	format: ReportEnum;

	// in_suggestion: any | null; // for SocialWork-report Type
	// out_suggestion: any | null; // for SocialWork-report Type

	static mapFromFormModel(formData: RequisitionReportFormModel): RequisitionReportPayload {
		const payload = new RequisitionReportPayload();

		payload.division = formData.division;
		payload.referral = formData.referral;
		payload.dialysis = formData.dialysis;
		payload.accident = formData.accident;
		// payload.summary = formData.summary;
		// payload.all = formData.all;
		// payload.by_division = formData.by_division;

		payload.start_date = formData.start_date ? formatLocalDate(formData.start_date) : "";
		payload.end_date = formData.end_date ? formatLocalDate(formData.end_date) : "";
		payload.format = formData.format;

		// payload.in_suggestion = formData.in_suggestion; // for SocialWork-report Type
		// payload.out_suggestion = formData.out_suggestion; // for SocialWork-report Type
		return payload;
	}

	mapDateRange(dataRange: IDateRange) {
		this.start_date = dataRange.begin;
		this.end_date = dataRange.end;
	}

	mapTypesOption(referralTypes: any[] | null, permissionTypes?: any[] | null) {
		let permissionTypesObject: { employee?: any; family?: any; personnel?: any } | null = null;
		if (permissionTypes && permissionTypes.length > 0) {
			permissionTypesObject = {};
			permissionTypes.forEach(item => {
				if (item === 1 && permissionTypesObject) permissionTypesObject.employee = 1;
				if (item === 2 && permissionTypesObject) permissionTypesObject.family = 2;
				if (item === 3 && permissionTypesObject) permissionTypesObject.personnel = 3;
			});
		}

		if (referralTypes && referralTypes.length > 0) {
			referralTypes.forEach(item => {
				if (item === 1) this.referral = permissionTypesObject ? [permissionTypesObject] : null;
				if (item === 2) this.accident = permissionTypesObject ? [permissionTypesObject] : null;
				if (item === 3) this.dialysis = permissionTypesObject ? [permissionTypesObject] : null;
			});
		} else {
			this.referral = null;
			this.dialysis = null;
			this.accident = null;
		}

		// for SocialWork-report Type
		// if (suggestionTypes && suggestionTypes.length > 0) {
		// 	suggestionTypes.forEach(item => {
		// 		if (item === 1) this.in_suggestion = permissionTypesObject ? [permissionTypesObject] : null;
		// 		if (item === 2) this.out_suggestion = permissionTypesObject ? [permissionTypesObject] : null;
		// 	});
		// } else {
		// 	this.in_suggestion = null;
		// 	this.out_suggestion = null;
		// }
	}
}
