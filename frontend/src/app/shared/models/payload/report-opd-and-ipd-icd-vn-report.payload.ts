import { FormGroup } from "@angular/forms";
import { concatLocalDateTime, formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";
import { DATE_PAYLOAD_FORMAT,TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export interface IReportOpdAndIpdIcdVnReport {
	payer_type: Array<string> | undefined;
	payer_plan_name: string | undefined;
	patient_billing_code: string | undefined;
	billing_status: Array<string> | undefined;
	complete_status: string | undefined;
	visit_status: Array<string> | undefined;
	visit_priority: Array<string> | undefined;
	patient_type: Array<string> | undefined;
	institution: Array<string> | undefined;
	department: Array<string> | undefined;
	station: Array<string> | undefined;
	doctor_name: Array<string> | undefined;
	visit_date_start: string | undefined;
	visit_date_end: string | undefined;
	thlang: boolean | undefined;
}

export class ReportOpdAndIpdIcdVnReportPayload implements IReportOpdAndIpdIcdVnReport {
	payer_type: string[] | undefined;
	payer_plan_name: string | undefined;
	patient_billing_code: string | undefined;
	billing_status: string[] | undefined;
	complete_status: string | undefined;
	visit_status: string[] | undefined;
	visit_priority: string[] | undefined;
	patient_type: string[] | undefined;
	institution: string[] | undefined;
	department: string[] | undefined;
	station: string[] | undefined;
	doctor_name: string[] | undefined;
	visit_date_start: string | undefined;
	visit_date_end: string | undefined;
	thlang: boolean | undefined;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdIcdVnReport = new ReportOpdAndIpdIcdVnReportPayload();
		const paymentTypes = formData.paymentTypes
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);
		const visitStatuses = formData.visitStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);
		const priorityTypes = formData.priorityTypes
			?.filter(element => element.checked)
			.map(element => element.metaData?.value! as string);
		const billingStatuses = formData.billingStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);

		payload.payer_type = paymentTypes?.length ? paymentTypes : undefined;
		payload.payer_plan_name = formData.payorPlanName ?? undefined;
		payload.patient_billing_code = formData.patientBillingCode ?? undefined;
		payload.billing_status = billingStatuses?.length ? billingStatuses : undefined;
		payload.complete_status = formData.completedTypeName ?? undefined;
		payload.visit_status = visitStatuses?.length ? visitStatuses : undefined;
		payload.visit_priority = priorityTypes?.length ? priorityTypes : undefined;
		payload.patient_type =
			formData.patientTypeNew || formData.patientTypeOld
				? [formData.patientTypeNew ? "New" : "", formData.patientTypeOld ? "Old" : ""]
				: undefined;
		payload.patient_type = payload.patient_type ? payload.patient_type.filter(element => element.length) : undefined;
		payload.institution = formData.institutionUuid ? [formData.institutionUuid] : undefined;
		payload.department = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.station = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		payload.doctor_name = formData.doctorUuid ? [formData.doctorUuid] : undefined;
		payload.visit_date_start =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.begin!);
    const formattedStartDateTime = concatLocalDateTime(payload.visit_date_start , formData.visitOrAdmitStartTime ?? "00:00" );
		payload.visit_date_start = `${formatDate(formattedStartDateTime,DATE_PAYLOAD_FORMAT)} ${formatDate(formattedStartDateTime,TIME_PAYLOAD_FORMAT)}`;
		payload.visit_date_end =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.end!);
    const formattedEndDateTime = concatLocalDateTime(payload.visit_date_end , formData.visitOrAdmitEndTime ?? "23:59" );
		payload.visit_date_end = `${formatDate(formattedEndDateTime,DATE_PAYLOAD_FORMAT)} ${formatDate(formattedEndDateTime,TIME_PAYLOAD_FORMAT)}`;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
