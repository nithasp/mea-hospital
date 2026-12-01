import { IReportSubData } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IReferralReport";

import { FormControl, Validators } from "@angular/forms";
import { ReportEnum } from "@shared/enums/report.enum";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

interface IRequisitionReportForm {
	dateRange: FormControl<IDateRange | null> | IDateRange | null; // for start_date, end_date
	start_date: FormControl<string | null> | string;
	end_date: FormControl<string | null> | string;

	referral: FormControl<Array<IReportSubData> | null> | Array<IReportSubData> | null;
	dialysis: FormControl<Array<IReportSubData> | null> | Array<IReportSubData> | null;
	accident: FormControl<Array<IReportSubData> | null> | Array<IReportSubData> | null;
	division: FormControl<number | null> | number | null;

	// summary?: FormControl<number | null> | number | null;
	// all?: FormControl<number | null> | number | null;
	// by_division?: FormControl<number | null> | number | null;

	referralTypes?: FormControl<Array<any> | null> | Array<any> | null;
	permissionTypes?: FormControl<Array<any> | null> | Array<any> | null;
	suggestionTypes?: FormControl<Array<any> | null> | Array<any> | null; // for SocialWork-report Type

	format: FormControl<ReportEnum | null> | ReportEnum | null;

	in_suggestion: FormControl<any | null> | any | null; // for SocialWork-report Type
	out_suggestion: FormControl<any | null> | any | null; // for SocialWork-report Type
}

export class RequisitionReportForm implements IRequisitionReportForm {
	format = new FormControl<ReportEnum | null>(null, {
		validators: [Validators.required]
	});
	dateRange = new FormControl<IDateRange | null>(null);
	start_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	end_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});

	referral = new FormControl<Array<IReportSubData> | null>(null, {
		nonNullable: true
	});
	dialysis = new FormControl<Array<IReportSubData> | null>(null, {
		nonNullable: true
	});
	accident = new FormControl<Array<IReportSubData> | null>(null, {
		nonNullable: true
	});
	division = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	// summary = new FormControl<number | null>(null);
	// all = new FormControl<number | null>(null);
	// by_division = new FormControl<number | null>(null);
	// TODO: test form formatting
	referralTypes = new FormControl<Array<any> | null>(null);
	permissionTypes = new FormControl<Array<any> | null>(null);
	suggestionTypes = new FormControl<Array<any> | null>(null); // for SocialWork-report Type

	in_suggestion = new FormControl<any>(null, {
		nonNullable: true
	}); // for SocialWork-report Type
	out_suggestion = new FormControl<any>(null, {
		nonNullable: true
	}); // for SocialWork-report Type
}

export class RequisitionReportFormModel implements IRequisitionReportForm {
	format: ReportEnum;
	referral: Array<IReportSubData> | null;
	dialysis: Array<IReportSubData> | null;
	accident: Array<IReportSubData> | null;
	division: number;
	// summary?: number | null | undefined;
	// all?: number | null | undefined;
	// by_division?: number | null | undefined;
	dateRange: IDateRange;
	start_date: string;
	end_date: string;

	referralTypes?: Array<any> | null;
	permissionTypes?: Array<any> | null;
	suggestionTypes?: Array<any> | null; // for SocialWork-report Type

	in_suggestion: any | null; // for SocialWork-report Type
	out_suggestion: any | null; // for SocialWork-report Type
}
