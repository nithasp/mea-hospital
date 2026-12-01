import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportRegistrationReportFilters } from "../forms/report-registration-report-filters.form";

export class ReportRegistrationMedicalReportPayload {
	requested_from_date: string | null;
	requested_to_date: string | null;
	approved_from_date: string | null;
	approved_to_date: string | null;
	returned_from_date: string | null;
	returned_to_date: string | null;
	page_size: number | null;
	page_no: number | null;
	request_status: Array<string> | null;
	thlang: boolean | null;

	static mapFromFormModel(
		formData: FormGroup<IReportRegistrationReportFilters>["value"]
	): ReportRegistrationMedicalReportPayload {
		const payload = new ReportRegistrationMedicalReportPayload();
		const requestStatuses = formData.requestStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);

		payload.requested_from_date =
			formData.dateType === "Current Date"
				? formatDate(formData.requestedExactDate!)
				: formatDate(formData.requestedDateRange?.begin!);
		payload.requested_to_date =
			formData.dateType === "Current Date"
				? formatDate(formData.requestedExactDate!)
				: formatDate(formData.requestedDateRange?.end!);
		payload.approved_from_date = formData.approvedDate ? formatDate(formData.approvedDate) : null;
		payload.approved_to_date = formData.approvedDate ? formatDate(formData.approvedDate) : null;
		payload.returned_from_date = formData.returnDate ? formatDate(formData.returnDate) : null;
		payload.returned_to_date = formData.returnDate ? formatDate(formData.returnDate) : null;
		// payload.page_size = null;
		// payload.page_no = null;
		payload.request_status = requestStatuses?.length ? requestStatuses : null;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
