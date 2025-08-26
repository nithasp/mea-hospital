import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";

export interface IReportOpdAndIpdORRequestReport {
	order_start_date: string | undefined;
	order_end_date: string | undefined;
	institution: Array<string> | undefined;
	ordering_department_uuid: Array<string> | undefined;
	order_nurse_station_uuid: Array<string> | undefined;
	or_request_status: Array<string> | undefined;

	thlang: boolean | undefined;
}

export class ReportOpdAndIpdORRequestPayload implements IReportOpdAndIpdORRequestReport {
	order_start_date: string | undefined;
	order_end_date: string | undefined;
	institution: string[] | undefined;
	ordering_department_uuid: string[] | undefined;
	order_nurse_station_uuid: string[] | undefined;
	or_request_status: string[] | undefined;

	thlang: boolean | undefined;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdORRequestReport = new ReportOpdAndIpdORRequestPayload();

		payload.order_start_date = formatDate(formData.orderRequestDateExactDate!);
		payload.order_end_date = formatDate(formData.orderRequestDateExactDate!);

		payload.institution = formData.institutionUuid ? [formData.institutionUuid] : undefined;
		payload.ordering_department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.order_nurse_station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		payload.or_request_status = this.getRequestStatuses(formData);
		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}

	static getRequestStatuses(formData: any): string[] {
		const statuses: string[] = [];

		if (formData.orRequestStatusAll) {
			return ["cancelled", "completed", "pending", "reschedule", "schedule"];
		} else {
			if (formData.orRequestStatusCancelled) statuses.push("cancelled");
			if (formData.orRequestStatusCompleted) statuses.push("completed");
			if (formData.orRequestStatusPending) statuses.push("pending");
			if (formData.orRequestStatusReSchedule) statuses.push("reSchedule");
			if (formData.orRequestStatusSchedule) statuses.push("schedule");
		}

		return statuses;
	}
}
