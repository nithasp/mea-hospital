import { FormControl, Validators } from "@angular/forms";
import { IDateRange } from "@shared/models/interfaces/base/IBase";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ISuggestionReport } from "../../interfaces/base/ISuggestionReport";

interface ISocialWorkReportForm {
	dateRange: FormControl<IDateRange | null> | IDateRange | null; // for start_date, end_date
	start_date: FormControl<string | null> | string;
	end_date: FormControl<string | null> | string;

	in_suggestion: FormControl<any | null> | any | null;
	out_suggestion: FormControl<any | null> | any | null;
	// summary: FormControl<boolean | null> | boolean;
	division: FormControl<number[] | null> | number[] | null;
	divisionChips: FormControl<Array<AutoCompleteOption<any>>> | Array<AutoCompleteOption<any>>;

	all_division: FormControl<boolean | null> | boolean;

	suggestionTypes?: FormControl<Array<any> | null> | Array<any> | null;
	permissionTypes?: FormControl<Array<any> | null> | Array<any> | null;
}

export class SocialWorkReportForm implements ISocialWorkReportForm {
	dateRange = new FormControl<IDateRange | null>(null);
	start_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	end_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});

	in_suggestion = new FormControl<any>(null, {
		nonNullable: true
	});
	out_suggestion = new FormControl<any>(null, {
		nonNullable: true
	});
	division = new FormControl<number[] | null>(null, {
		validators: [Validators.required]
	});
	divisionChips = new FormControl<Array<AutoCompleteOption<any>>>([], {
		nonNullable: true
	});
	all_division = new FormControl<boolean | null>(false);

	suggestionTypes = new FormControl<Array<any> | null>(null);
	permissionTypes = new FormControl<Array<any> | null>(null);
}

export class SocialWorkReportFormModel implements ISocialWorkReportForm {
	in_suggestion: any | null;
	out_suggestion: any | null;
	division: number[];
	divisionChips: AutoCompleteOption<any>[];
	all_division: boolean;
	// summary: boolean;
	dateRange: IDateRange;
	start_date: string;
	end_date: string;

	suggestionTypes?: Array<any> | null;
	permissionTypes?: Array<any> | null;

	static mapFromViewModel(viewData: ISuggestionReport): SocialWorkReportFormModel {
		const formData = new SocialWorkReportFormModel();
		viewData.in_suggestion = formData.in_suggestion;
		viewData.out_suggestion = formData.out_suggestion;
		viewData.division = formData.division;
		viewData.all_division = formData.all_division;
		// viewData.summary = formData.summary;
		viewData.dateRange = formData.dateRange;
		viewData.start_date = formData.start_date;
		viewData.end_date = formData.end_date;

		viewData.suggestionTypes = formData.suggestionTypes;
		viewData.permissionTypes = formData.permissionTypes;

		return formData;
	}
}
