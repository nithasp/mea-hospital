import { FormGroup } from "@angular/forms";
import { concatLocalDateTime, formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";
import { DATE_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export interface IReportOpdAndIpdIcdDetailReport {
	service_type: Array<string> | undefined;
	payment_type: Array<string> | undefined;
	payer_plan_type: Array<number> | undefined;
	nursing_station_uuid: Array<string> | undefined;
	department_uuid: Array<string> | undefined;
	institution_uuid: Array<string> | undefined;
	doctor_uuid: Array<string> | undefined;
	icd_type: string | undefined;
	main_disease_code: Array<string> | undefined;
	main_disease_name: Array<string> | undefined;
	visit_date_time_start: string | undefined;
	visit_date_time_end: string | undefined;
	thlang: boolean | null;
}

export class ReportOpdAndIpdIcdDetailReportPayload implements IReportOpdAndIpdIcdDetailReport {
	service_type: string[] | undefined;
	payment_type: string[] | undefined;
	payer_plan_type: number[] | undefined;
	nursing_station_uuid: string[] | undefined;
	department_uuid: string[] | undefined;
	institution_uuid: string[] | undefined;
	doctor_uuid: string[] | undefined;
	icd_type: string | undefined;
	main_disease_code: Array<string> | undefined;
	main_disease_name: Array<string> | undefined;
	visit_date_time_start: string | undefined;
	visit_date_time_end: string | undefined;
	thlang: boolean | null;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdIcdDetailReport = new ReportOpdAndIpdIcdDetailReportPayload();
		const paymentTypes = formData.paymentTypes
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);

		payload.service_type =
			formData.serviceTypeIpd || formData.serviceTypeOpd
				? [formData.serviceTypeIpd ? "IPD" : "", formData.serviceTypeOpd ? "OPD" : ""]
				: undefined;
		payload.service_type = payload.service_type ? payload.service_type.filter(element => element.length) : undefined;
		payload.payment_type = paymentTypes?.length ? paymentTypes : undefined;
		payload.payer_plan_type = formData.payorPlan ? [formData.payorPlan] : undefined;
		payload.nursing_station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.institution_uuid = formData.institutionUuid ? [formData.institutionUuid] : undefined;
		payload.doctor_uuid = formData.doctorUuid ? [formData.doctorUuid] : undefined;
		payload.icd_type = formData.icdType ?? undefined;
		payload.main_disease_code = formData.icdChildData?.length
			? formData.icdChildData.map(element => element.code_id)
			: undefined;
		payload.main_disease_name = undefined;
		payload.visit_date_time_start =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.begin!);
    const formattedStartDateTime = concatLocalDateTime(payload.visit_date_time_start , formData.visitOrAdmitStartTime ?? "00:00" );
    payload.visit_date_time_start = `${formatDate(formattedStartDateTime,DATE_PAYLOAD_FORMAT)} ${formatDate(formattedStartDateTime,TIME_PAYLOAD_FORMAT)}`;
   	payload.visit_date_time_end =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.end!);
    const formattedEndDateTime = concatLocalDateTime(payload.visit_date_time_end , formData.visitOrAdmitEndTime ?? "23:59" );
    payload.visit_date_time_end = `${formatDate(formattedEndDateTime,DATE_PAYLOAD_FORMAT)} ${formatDate(formattedEndDateTime,TIME_PAYLOAD_FORMAT)}`;
		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}
		return payload;
	}
}
