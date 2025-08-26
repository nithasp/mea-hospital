import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

import { IReportAdtANReportFilters } from "../forms/report-adt-an-report-filters.form";

export interface IReportAdtAdmitStatisticsReport extends ICommonFiltersV2 {
	thlang: boolean;
	admit_date_start: string | undefined;
	admit_date_end: string | undefined;
	institution_uuid?: Array<string> | undefined;
	department_uuid?: Array<string> | undefined;
	station_uuid?: Array<string> | undefined;
	age_group_start: number | undefined;
	age_group_end: number | undefined;
	patient_type: string | undefined;
	payer_plan?: number | undefined;
	ward?: Array<number> | undefined;
	doctor_uuid?: string | undefined;
}

export class ReportAdtAdmitStatisticsReportPayload implements IReportAdtAdmitStatisticsReport {
	thlang: boolean;
	admit_date_start: string | undefined;
	admit_date_end: string | undefined;
	institution_uuid: Array<string> | undefined;
	department_uuid: string[] | undefined;
	station_uuid: string[] | undefined;
	age_group_start: number | undefined;
	age_group_end: number | undefined;
	patient_type: string | undefined;
	payer_plan: number | undefined;
	ward?: Array<number> | undefined;
	doctor_uuid?: string | undefined;

	static mapFromFormModel(
		formData: FormGroup<IReportAdtANReportFilters>["value"],
		type: string
	): ReportAdtAdmitStatisticsReportPayload {
		const payload: ReportAdtAdmitStatisticsReportPayload = new ReportAdtAdmitStatisticsReportPayload();

		const visitDateStart =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.begin!);
		payload.admit_date_start = `${visitDateStart} ${formData.visitOrAdmitStartTime ?? "00:00"}`;
		const visitDateEnd =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.end!);
		payload.admit_date_end = `${visitDateEnd} ${formData.visitOrAdmitEndTime ?? "23:59"}`;
		payload.patient_type = !formData.patientTypeAll
			? formData.patientTypeNew
				? "new"
				: formData.patientTypeOld
				? "old"
				: undefined
			: undefined;
		if (!formData.ageGroupAll) {
			payload.age_group_start = formData.ageGroupFrom ?? undefined;
			payload.age_group_end = formData.ageGroupTo ?? undefined;
		}

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		if (type === "department") {
			payload.institution_uuid = formData.institutionUuid ? [formData.institutionUuid!] : undefined;
			payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		}

		if (type === "department-payer-plan") {
			payload.institution_uuid = formData.institutionUuid ? [formData.institutionUuid!] : undefined;
			payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
			payload.payer_plan = formData.payorPlan ?? undefined;
		}

		if (type === "department-ward") {
			payload.institution_uuid = formData.institutionUuid ? [formData.institutionUuid!] : undefined;
			payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
			payload.ward = (formData.wardIds ?? []).length ? formData.wardIds! : undefined;
		}

		if (type === "doctor-ward") {
			payload.institution_uuid = formData.institutionUuid ? [formData.institutionUuid!] : undefined;
			payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
			payload.station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		}

		if (type === "patientstatus-discharge") {
			payload.station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
			payload.doctor_uuid = formData.doctorUuid ? formData.doctorUuid! : undefined;
		}

		if (type === "discharge-type") {
			payload.station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
			payload.doctor_uuid = formData.doctorUuid ? formData.doctorUuid! : undefined;
		}
		return payload;
	}
}
