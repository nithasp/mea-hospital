import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";

export interface IReportOpdAndIpdVisitStatistiesReport {
	report_type: string | undefined;
	visit_date_start: string | undefined;
	visit_date_end: string | undefined;
	patient_type: Array<string> | undefined;
	visit_type: Array<string> | undefined;
	visit_priority: Array<string> | undefined;

	age_start: number | undefined;
	age_end: number | undefined;

	institution: Array<string> | undefined;
	department: Array<string> | undefined;
	station_uuid: Array<string> | undefined;
	doctor_name: Array<string> | undefined;
	payer_plan_name: number | undefined;
	thlang: boolean | undefined;
}

export class ReportOpdAndIpdVisitStatistiesReportPayload implements IReportOpdAndIpdVisitStatistiesReport {
	report_type: string | undefined;
	visit_date_start: string | undefined;
	visit_date_end: string | undefined;

	patient_type: string[] | undefined;
	visit_type: string[] | undefined;
	visit_priority: string[] | undefined;

	age_start: number | undefined;
	age_end: number | undefined;

	institution: string[] | undefined;
	department: string[] | undefined;
	station_uuid: string[] | undefined;
	doctor_name: string[] | undefined;

	payer_plan_name: number | undefined;

	thlang: boolean | undefined;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdVisitStatistiesReport = new ReportOpdAndIpdVisitStatistiesReportPayload();

		payload.report_type = formData.report_type ?? undefined;

		payload.visit_date_start =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.begin!);
		payload.visit_date_start = `${payload.visit_date_start} ${formData.visitOrAdmitStartTime ?? "00:00"}`;
		payload.visit_date_end =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.end!);
		payload.visit_date_end = `${payload.visit_date_end} ${formData.visitOrAdmitEndTime ?? "23:59"}`;

		const patientType =
			formData.patientTypeNew || formData.patientTypeOld
				? [formData.patientTypeNew ? "New" : "", formData.patientTypeOld ? "Old" : ""]
				: undefined;
		payload.patient_type = patientType ? patientType.filter(element => element.length) : undefined;

		const visitTyps = formData.visitTypes?.filter(element => element.checked).map(element => element.metaData?.label!);
		payload.visit_type = visitTyps?.length ? visitTyps : undefined;

		const priorityTypes = formData.priorityTypes
			?.filter(element => element.checked)
			.map(element => element.metaData?.value! as string);
		payload.visit_priority = priorityTypes?.length ? priorityTypes : undefined;

		if (!formData.ageGroupAll) {
			payload.age_start = formData.ageGroupFrom ?? undefined;
			payload.age_end = formData.ageGroupTo ?? undefined;
		}

		payload.institution = formData.institutionUuid ? [formData.institutionUuid] : undefined;
		payload.department = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		payload.doctor_name = formData.doctorUuid ? [formData.doctorUuid] : undefined;
		payload.payer_plan_name = formData.payorPlan ?? undefined;

		payload.thlang = formData.reportSelectedLangs === "th" ? true : false;

		return payload;
	}
}
