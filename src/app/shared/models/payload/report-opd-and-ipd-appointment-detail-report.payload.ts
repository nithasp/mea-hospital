import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";

export interface IReportOpdAndIpdAppointmentDetailReport {
	appointment_start_date: string | undefined;
	appointment_end_date: string | undefined;
	institution: string | undefined;
	department: Array<string> | undefined;
	doctor: string | undefined;
	payment_type: number | undefined;

	thlang: boolean | undefined;
}

export class ReportOpdAndIpdAppointmentDetailPayload implements IReportOpdAndIpdAppointmentDetailReport {
	institution: string | undefined;
	department: string[] | undefined;
	doctor: string | undefined;
	appointment_start_date: string | undefined;
	appointment_end_date: string | undefined;
	payment_type: number | undefined;

	thlang: boolean | undefined;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdAppointmentDetailReport = new ReportOpdAndIpdAppointmentDetailPayload();

		payload.institution = formData.institutionUuid ? formData.institutionUuid : undefined;
		payload.department = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.doctor = formData.doctorUuid ? formData.doctorUuid : undefined;
		payload.appointment_start_date =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.begin!);
		payload.appointment_start_date = `${payload.appointment_start_date} ${formData.visitOrAdmitStartTime ?? "00:00"}`;
		payload.appointment_end_date =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.end!);
		payload.appointment_end_date = `${payload.appointment_end_date} ${formData.visitOrAdmitEndTime ?? "23:59"}`;

		payload.payment_type = formData.paymentType ?? undefined;
		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
