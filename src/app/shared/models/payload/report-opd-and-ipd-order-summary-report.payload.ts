import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";

export interface IReportOpdAndIpdOrderSummaryReport {
	department_uuid: Array<string> | undefined;
	institution_uuid: string | undefined;
	doctor_uuid: string | undefined;
	order_sources: Array<string> | undefined;
	item_types: Array<string> | undefined;
	order_date: { type: string; date?: string; date_from?: string; date_to?: string } | undefined;
	visit_date: { type: string; date?: string; date_from?: string; date_to?: string } | undefined;
	thlang: boolean | undefined;
}

export class ReportOpdAndIpdOrderSummaryReportPayload implements IReportOpdAndIpdOrderSummaryReport {
	department_uuid: string[] | undefined;
	institution_uuid: string | undefined;
	doctor_uuid: string | undefined;
	order_sources: string[] | undefined;
	item_types: string[] | undefined;
	order_date: { type: string; date?: string; date_from?: string; date_to?: string } | undefined;
	visit_date: { type: string; date?: string; date_from?: string; date_to?: string } | undefined;
	thlang: boolean | undefined;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdOrderSummaryReport = new ReportOpdAndIpdOrderSummaryReportPayload();

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		if (
			formData.visitOrAdmitDateType &&
			formData.visitOrAdmitDateType !== "Current Date" &&
			formData.visitOrAdmitDateRange
		) {
			payload.visit_date = {
				type: "range",
				date_from: formatDate(formData.visitOrAdmitDateRange?.begin!),
				date_to: formatDate(formData.visitOrAdmitDateRange?.end!)
			};
		} else {
			payload.visit_date = {
				type: "exact",
				date: formatDate(formData.visitOrAdmitExactDate!)
			};
		}

		if (formData.orderDateType && formData.orderDateType !== "Current Date" && formData.orderDateRange) {
			payload.order_date = {
				type: "range",
				date_from: formatDate(formData.orderDateRange?.begin!),
				date_to: formatDate(formData.orderDateRange?.end!)
			};
		} else if (formData.orderDateExactDate) {
			payload.order_date = {
				type: "exact",
				date: formatDate(formData.orderDateExactDate!)
			};
		}

		payload.order_sources = (formData.orderSource ?? []).length ? formData.orderSource! : undefined;
		payload.doctor_uuid = formData.doctorUuid ?? undefined;
		payload.institution_uuid = formData.institutionUuid ?? undefined;
		payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		return payload;
	}
}
