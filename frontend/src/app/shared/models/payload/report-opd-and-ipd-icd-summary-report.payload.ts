import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";
import { ICommonDateFilter, ICommonFiltersV2 } from "../interfaces/base/IFiltersV2";

export interface IReportOpdAndIpdIcdSummaryReport extends ICommonFiltersV2 {
	hospital_uuid: string | undefined;
	department_uuid: Array<string> | undefined;
	station_uuid: Array<string> | undefined;
	appointment_status: Array<string> | undefined;
	icd_type: number | undefined;
	icd_code: Array<string> | undefined;
	icd_name: string | undefined;
	doctor_uuid: Array<string> | undefined;
	payor_plan_id: number | undefined;
	gender: Array<number> | undefined;
	service_types: Array<string> | undefined;
	thlang?: boolean | null;
}

export class ReportOpdAndIpdIcdSummaryReportPayload implements IReportOpdAndIpdIcdSummaryReport {
	hospital_uuid: string | undefined;
	department_uuid: string[] | undefined;
	station_uuid: string[] | undefined;
	appointment_status: string[] | undefined;
	icd_type: number | undefined;
	icd_code: Array<string> | undefined;
	icd_name: string | undefined;
	doctor_uuid: string[] | undefined;
	payor_plan_id: number | undefined;
	gender: number[] | undefined;
	service_types: string[] | undefined;
	page_no?: number | undefined;
	page_size?: number | undefined;
	sort_as?: string | undefined;
	sort_on?: string | undefined;
	search_in?: string | undefined;
	search_text?: string | undefined;
	field_set?: string | undefined;
	selected_id?: string | undefined;
	is_active?: number | undefined;
	enum_type?: string | undefined;
	module?: string | undefined;
	parent_id?: number | undefined;
	date?: Partial<ICommonDateFilter>;

	thlang?: boolean | null;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdIcdSummaryReport = new ReportOpdAndIpdIcdSummaryReportPayload();
		const genderTypes = formData.genderTypes
			?.filter(element => element.checked)
			.map(element => element.metaData?.idInt!);

		payload.date =
			formData.visitOrAdmitDateType === "Current Date"
				? {
						type: "exact",
						date: formatDate(formData.visitOrAdmitExactDate!)
				  }
				: {
						type: "range",
						date_from: formatDate(formData.visitOrAdmitDateRange?.begin!),
						date_to: formatDate(formData.visitOrAdmitDateRange?.end!)
				  };
		payload.hospital_uuid = formData.institutionUuid ?? undefined;
		payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		payload.doctor_uuid = formData.doctorUuid ? [formData.doctorUuid] : undefined;
		payload.payor_plan_id = formData.payorPlan ?? undefined;
		payload.gender = genderTypes?.length ? genderTypes : undefined;
		payload.service_types =
			formData.serviceTypeIpd || formData.serviceTypeOpd
				? [formData.serviceTypeIpd ? "IPD" : "", formData.serviceTypeOpd ? "OPD" : ""]
				: undefined;
		payload.service_types = payload.service_types ? payload.service_types.filter(element => element.length) : undefined;
		payload.icd_type = formData.icdType ? formData.icdDiagnosisParent ?? undefined : undefined;
		payload.icd_code = formData.icdChildData?.length
			? formData.icdChildData.map(element => element.code_id)
			: undefined;
		payload.icd_name = undefined;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
