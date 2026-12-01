import { FormControl, Validators } from "@angular/forms";
import { ReportEnum } from "@shared/enums/report.enum";
import { IDateRange } from "@shared/models/interfaces/base/IBase";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IReferralReport } from "../../interfaces/http/IReferralReport";

interface IReferralReportForm {
	dateRange: FormControl<IDateRange | null> | IDateRange | null; // for start_date, end_date
	start_date: FormControl<string | null> | string;
	end_date: FormControl<string | null> | string;

	referral: FormControl<Array<number> | null> | Array<number> | null;
	dialysis: FormControl<Array<number> | null> | Array<number> | null;
	accident: FormControl<Array<number> | null> | Array<number> | null;
	// division: FormControl<number | null> | number | null;
	division: FormControl<number[] | null> | number[] | null;
	divisionChips: FormControl<Array<AutoCompleteOption<any>>> | Array<AutoCompleteOption<any>>;

	all_division: FormControl<boolean | null> | boolean;

	// summary?: FormControl<number | null> | number | null;
	// all?: FormControl<number | null> | number | null;
	// by_division?: FormControl<number | null> | number | null;

	referralTypes: FormControl<Array<any> | null> | Array<any> | null;
	permissionTypes: FormControl<Array<any> | null> | Array<any> | null;
	suggestionTypes: FormControl<Array<any> | null> | Array<any> | null; // for SocialWork-report Type

	format: FormControl<ReportEnum | null> | ReportEnum | null;

	in_suggestion: FormControl<any | null> | any | null; // for SocialWork-report Type
	out_suggestion: FormControl<any | null> | any | null; // for SocialWork-report Type
}

export class ReferralReportForm implements IReferralReportForm {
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

	referral = new FormControl<Array<number> | null>(null, {
		nonNullable: true
	});
	dialysis = new FormControl<Array<number> | null>(null, {
		nonNullable: true
	});
	accident = new FormControl<Array<number> | null>(null, {
		nonNullable: true
	});
	// division = new FormControl<number | null>(null, {
	// 	validators: [Validators.required]
	// });

	division = new FormControl<number[] | null>(null, {
		validators: [Validators.required]
	});
	divisionChips = new FormControl<Array<AutoCompleteOption<any>>>([], {
		nonNullable: true
	});
	all_division = new FormControl<boolean | null>(false);

	// summary = new FormControl<number | null>(null);
	// all = new FormControl<number | null>(null);
	// by_division = new FormControl<number | null>(null);
	// TODO: test form formatting
	referralTypes = new FormControl<Array<any> | null>(null);
	permissionTypes = new FormControl<Array<any> | null>(null, {
		validators: [Validators.required]
	});
	suggestionTypes = new FormControl<Array<any> | null>(null); // for SocialWork-report Type

	in_suggestion = new FormControl<any>(null, {
		nonNullable: true
	}); // for SocialWork-report Type
	out_suggestion = new FormControl<any>(null, {
		nonNullable: true
	}); // for SocialWork-report Type
}

export class ReferralReportFormModel implements IReferralReportForm {
	format: ReportEnum;
	referral: Array<number> | null;
	dialysis: Array<number> | null;
	accident: Array<number> | null;
	// division: number;
	division: number[];
	divisionChips: AutoCompleteOption<any>[];
	all_division: boolean;
	// summary?: number | null | undefined;
	// all?: number | null | undefined;
	// by_division?: number | null | undefined;
	dateRange: IDateRange;
	start_date: string;
	end_date: string;

	referralTypes: Array<any> | null;
	permissionTypes: Array<any> | null;
	suggestionTypes: Array<any> | null; // for SocialWork-report Type

	in_suggestion: any | null; // for SocialWork-report Type
	out_suggestion: any | null; // for SocialWork-report Type

	static mapFromViewModel(viewData: IReferralReport): ReferralReportFormModel {
		const formData = new ReferralReportFormModel();
		// TODO: recheck form mapping
		formData.division = viewData.division;
		formData.all_division = viewData.all_division;
		formData.referral = viewData.referral;
		formData.dialysis = viewData.dialysis;
		formData.accident = viewData.accident;
		// formData.summary = viewData.summary;
		// formData.all = viewData.all;
		// formData.by_division = viewData.by_division;
		formData.dateRange = viewData.dateRange;
		formData.start_date = viewData.start_date;
		formData.end_date = viewData.end_date;

		formData.referralTypes = viewData.referralTypes;
		formData.permissionTypes = viewData.permissionTypes;
		formData.suggestionTypes = viewData.suggestionTypes; // for SocialWork-report Type

		formData.in_suggestion = viewData.in_suggestion; // for SocialWork-report Type
		formData.out_suggestion = viewData.out_suggestion; // for SocialWork-report Type
		return formData;
	}
}
