import { FormGroup } from "@angular/forms";
import { concatLocalDateTime, formatDate } from "@shared/functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

import { IReportAdtANReportFilters } from "../forms/report-adt-an-report-filters.form";
import { DATE_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export interface IReportAdtANReport extends ICommonFiltersV2 {
	admit_date_time_start: string | undefined;
	admit_date_time_end: string | undefined;
	institution: Array<string> | undefined;
	department: Array<string> | undefined;
	ward: Array<number> | undefined;
	doctor: Array<string> | undefined;
	patient_type: Array<string> | undefined;
	patient_billing_code: string | undefined;
	payer_type: Array<string> | undefined;
	payer_plan_name: string | undefined;
	billing_status: Array<string> | undefined;
	admit_request_status: Array<string> | undefined;
	thlang: boolean | undefined;
	sex: number[] | undefined;

	patient_status: Array<string> | undefined;
	discharge_type: Array<string> | undefined;
	bed_transfer_request_status: string | undefined; //Transferred
	admitted_doctor: Array<string> | undefined;
}

export class ReportAdtANReportPayload implements IReportAdtANReport {
	admit_date_time_start: string | undefined;
	admit_date_time_end: string | undefined;
	institution: string[] | undefined;
	department: string[] | undefined;
	ward: Array<number> | undefined;
	doctor: string[] | undefined;
	patient_type: string[] | undefined;
	patient_billing_code: string | undefined;
	payer_type: string[] | undefined;
	payer_plan_name: string | undefined;
	billing_status: string[] | undefined;
	admit_request_status: string[] | undefined;
	thlang: boolean | undefined;
	sex: number[] | undefined;

	patient_status: string[] | undefined;
	discharge_type: string[] | undefined;
	bed_transfer_request_status: string | undefined;
	admitted_doctor: string[] | undefined;

	static mapFromFormModel(formData: FormGroup<IReportAdtANReportFilters>["value"]): ReportAdtANReportPayload {
		const payload: IReportAdtANReport = new ReportAdtANReportPayload();

		const genderTypes = formData.genderTypes
			?.filter(element => element.checked)
			.map(element => element.metaData?.idInt!);

		const billingStatuses = formData.billingStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);

		const admitStatuses: any = formData.admitRequestStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.value.toString());

		const visit_date_start =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.begin!);
    const formattedStartDateTime = concatLocalDateTime(visit_date_start , formData.visitOrAdmitStartTime ?? "00:00" );
    payload.admit_date_time_start = `${formatDate(formattedStartDateTime,DATE_PAYLOAD_FORMAT)} ${formatDate(formattedStartDateTime,TIME_PAYLOAD_FORMAT)}`;
    const visit_date_end =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.end!);
    const formattedEndDateTime = concatLocalDateTime(visit_date_end , formData.visitOrAdmitEndTime ?? "23:59" );
    payload.admit_date_time_end= `${formatDate(formattedEndDateTime,DATE_PAYLOAD_FORMAT)} ${formatDate(formattedEndDateTime,TIME_PAYLOAD_FORMAT)}`;

		payload.doctor = formData.doctorUuid ? [formData.doctorUuid] : undefined;
		payload.department = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;

		payload.ward = (formData.wardIds ?? []).length ? formData.wardIds! : undefined;
		const paymentTypes = formData.paymentTypes
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);
		payload.payer_type = paymentTypes?.length ? paymentTypes : undefined;
		payload.payer_plan_name = formData.payorPlanName ?? undefined;

		payload.institution = formData.institutionUuid ? [formData.institutionUuid] : undefined;
		payload.patient_billing_code = formData.patientBillingCode ?? undefined;
		payload.patient_type =
			formData.patientTypeNew || formData.patientTypeOld
				? [formData.patientTypeNew ? "New" : "", formData.patientTypeOld ? "Old" : ""]
				: undefined;
		payload.patient_type = payload.patient_type ? payload.patient_type.filter(element => element.length) : undefined;
		payload.billing_status = billingStatuses?.length ? billingStatuses : undefined;

		payload.admit_request_status = formData.admitRequestStatuses && admitStatuses.length ? admitStatuses : undefined;
		payload.sex = genderTypes?.length ? genderTypes : undefined;
		payload.patient_status = formData.patientStatusOnDischarge ?? undefined;
		payload.bed_transfer_request_status = formData.bedTransferRequestStatus ? "Transferred" : undefined;
		payload.admitted_doctor = formData.doctorUuids ? formData.doctorUuids : undefined;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
