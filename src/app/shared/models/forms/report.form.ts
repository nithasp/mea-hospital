import { FormControl, FormGroup } from "@angular/forms";

import { ReportViewModel } from "../view/report.view";

interface IReportForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class ReportForm implements IReportForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class ReportFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: ReportViewModel): ReportFormModel {
		const formData = new ReportFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
