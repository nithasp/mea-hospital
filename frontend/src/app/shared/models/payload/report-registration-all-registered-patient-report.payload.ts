import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportRegistrationReportFilters } from "../forms/report-registration-report-filters.form";

export class ReportRegistrationAllRegisteredPatientReportPayload {
	register_start_date: string | null;
	register_end_date: string | null;
	visit_date_start: string | null;
	visit_date_end: string | null;
	limit: number | null;
	offset: number | null;
	thlang: boolean | null;

	static mapFromFormModel(
		formData: FormGroup<IReportRegistrationReportFilters>["value"]
	): ReportRegistrationAllRegisteredPatientReportPayload {
		const payload = new ReportRegistrationAllRegisteredPatientReportPayload();

		payload.register_start_date =
			formData.dateType === "Current Date"
				? formatDate(formData.requestedExactDate!)
				: formatDate(formData.requestedDateRange?.begin!);
		payload.register_end_date =
			formData.dateType === "Current Date"
				? formatDate(formData.requestedExactDate!)
				: formatDate(formData.requestedDateRange?.end!);
		payload.visit_date_start = formData.lastVisitDate ? formatDate(formData.lastVisitDate) : null;
		payload.visit_date_end = formData.lastVisitDate ? formatDate(formData.lastVisitDate) : null;
		payload.limit = null;
		payload.offset = null;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
