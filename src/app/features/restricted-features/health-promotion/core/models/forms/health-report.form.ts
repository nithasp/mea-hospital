import { FormControl, Validators } from "@angular/forms";
import { IHealthReport } from "../../interfaces/http/IHealthReport";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

interface IHealthReportForm {
	report_type: FormControl<number | null> | number;
	start_date: FormControl<string | null> | string;
	end_date: FormControl<string | null> | string;
	department_id: FormControl<number | null> | number;
	division: FormControl<number[] | null> | number[] | null;
	filter_by: FormControl<Array<AutoCompleteOption<any>>> | Array<AutoCompleteOption<any>>;
}

export class HealthReportForm implements IHealthReportForm {
	report_type = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	start_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	end_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	department_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	division = new FormControl<number[] | null>(null, {
		validators: [Validators.required]
	});
	filter_by = new FormControl<Array<AutoCompleteOption<any>>>([], {
		nonNullable: true
	});
}

export class HealthReportFormModel implements IHealthReportForm {
	report_type: number;
	start_date: string;
	end_date: string;
	department_id: number;
	division: number[];
	filter_by: AutoCompleteOption<any>[];

	static mapFromViewModel(viewData: IHealthReport): HealthReportFormModel {
		const formData = new HealthReportFormModel();

		formData.report_type = viewData.report_type;
		formData.start_date = viewData.start_date;
		formData.end_date = viewData.end_date;
		formData.department_id = viewData.department_id;
    formData.division = viewData.division;
		formData.filter_by = viewData.filter_by;

		return formData;
	}
}
