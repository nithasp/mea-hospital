import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";

export interface IReportOpdAndIpdOrderDetailReport {
  checked_in_date: { type: string; date?: string; date_from?: string; date_to?: string } | undefined;
	order_date: { type: string; date?: string; date_from?: string; date_to?: string } | undefined;
	institution_uuid: string | undefined;
	item_types: Array<string> | undefined;
	department_uuid: string | undefined;
	station_uuid: string | undefined;
	order_status: string | undefined;
	item_type_order_status: string | undefined;
	payment_methods: Array<number> | undefined;
	order_sources: Array<string> | undefined;
	orderItemStatuses: string | undefined;
	thlang: boolean | undefined;
}

export class ReportOpdAndIpdOrderDetailReportPayload implements IReportOpdAndIpdOrderDetailReport {
	checked_in_date: { type: string; date?: string; date_from?: string; date_to?: string } | undefined;
	order_date: { type: string; date?: string; date_from?: string; date_to?: string } | undefined;
	institution_uuid: string | undefined;
	item_types: string[] | undefined;
	department_uuid: string | undefined;
	station_uuid: string | undefined;
	order_status: string | undefined;
	item_type_order_status: string | undefined;
	payment_methods: number[] | undefined;
	order_sources: string[] | undefined;
	orderItemStatuses: string | undefined;
	thlang: boolean | undefined;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdOrderDetailReport = new ReportOpdAndIpdOrderDetailReportPayload();
		const paymentTypes = formData.paymentTypes
			?.filter(element => element.checked)
			.map(element => element.metaData?.idInt!);

		if (
			formData.visitOrAdmitDateType &&
			formData.visitOrAdmitDateType !== "Current Date" &&
			formData.visitOrAdmitDateRange
		) {
			payload.checked_in_date = {
				type: "range",
				date_from: formatDate(formData.visitOrAdmitDateRange?.begin!),
				date_to: formatDate(formData.visitOrAdmitDateRange?.end!)
			};
		} else {
			payload.checked_in_date = {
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

		payload.institution_uuid = formData.institutionUuid ? formData.institutionUuid : undefined;
		payload.item_types = (formData.itemType ?? []).length ? formData.itemType! : undefined;
		payload.department_uuid = formData.departmentUuid ?? undefined;
		payload.station_uuid = formData.stationUuid ?? undefined;
		payload.order_sources = (formData.orderSource ?? []).length ? formData.orderSource! : undefined;
		payload.payment_methods = (paymentTypes ?? []).length ? paymentTypes! : undefined;
		payload.item_type_order_status = formData.orderItemStatus ?? undefined;

		if (formData.orderStatusPending) {
			payload.order_status = "pending";
		} else if (formData.orderStatusCancelled) {
			payload.order_status = "cancelled";
		} else if (formData.orderStatusCompleted) {
			payload.order_status = "completed";
		} else {
			payload.order_status = undefined;
		}

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
