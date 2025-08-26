import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { IDateRange } from "../interfaces/base/IBase";
import { IMasterData } from "../interfaces/base/IMasterData";

export interface IReportRegistrationReportFilters {
	dateType: FormControl<"Current Date" | "Date Range" | null>;
	requestedExactDate: FormControl<string | null>;
	requestedDateRange: FormControl<IDateRange | null>;
	lastVisitDate: FormControl<string | null>;
	approvedDate: FormControl<string | null>;
	returnDate: FormControl<string | null>;
	requestStatusAll: FormControl<boolean | null>;
	requestStatuses: FormArray<FormGroup<IRequestStatus>>;
	reportSelectedLangs: FormControl<string | null>;
}

export interface IRequestStatus {
	metaData: FormControl<IMasterData | null>;
	checked: FormControl<boolean | null>;
}
export class ReportRegistrationReportFiltersForm implements IReportRegistrationReportFilters {
	dateType: FormControl<"Current Date" | "Date Range" | null> = new FormControl("Current Date");
	requestedExactDate: FormControl<string | null> = new FormControl(null, Validators.required);
	requestedDateRange: FormControl<IDateRange | null> = new FormControl(null, Validators.required);
	lastVisitDate: FormControl<string | null> = new FormControl(null);
	approvedDate: FormControl<string | null> = new FormControl(null);
	returnDate: FormControl<string | null> = new FormControl(null);
	requestStatusAll: FormControl<boolean | null> = new FormControl(null);
	requestStatuses: FormArray<FormGroup<IRequestStatus>> = new FormArray<FormGroup<IRequestStatus>>([]);
	reportSelectedLangs: FormControl<string | null> = new FormControl(null);
}

export class RequestStatusForm implements IRequestStatus {
	metaData: FormControl<IMasterData | null> = new FormControl(null);
	checked: FormControl<boolean | null> = new FormControl(null);

	static mapFromViewModel(viewData: IMasterData) {
		const formData: IRequestStatus = new RequestStatusForm();

		formData.checked.setValue(false);
		formData.metaData.setValue(viewData);

		return formData;
	}
}
