import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";

export interface IReportOpdAndIpdVnDetailReport {
	visit_date_start: string | undefined;
	visit_date_end: string | undefined;
	institution: Array<string> | undefined;
	doctor_name: Array<string> | undefined;
	icd_type: string | undefined;
	main_disease_code: number | undefined;
	main_disease_name: string | undefined;
	thlang: boolean | undefined;
}

export class ReportOpdAndIpdVnDetailPayload implements IReportOpdAndIpdVnDetailReport {
	institution: string[] | undefined;
	doctor_name: string[] | undefined;
	visit_date_start: string | undefined;
	visit_date_end: string | undefined;
	icd_type: string | undefined;
	main_disease_code: number | undefined;
	main_disease_name: string | undefined;
	thlang: boolean | undefined;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdVnDetailReport = new ReportOpdAndIpdVnDetailPayload();

		payload.institution = formData.institutionUuid ? [formData.institutionUuid] : undefined;
		payload.doctor_name = formData.doctorUuid ? [formData.doctorUuid] : undefined;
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

		payload.icd_type = formData.icdType ? formData.icdType : undefined;

		payload.icd_type = formData.icdType || undefined;
		payload.main_disease_code =
			formData.icdDiagnosisChild && formData.icdDiagnosisChild?.length > 0 ? formData.icdDiagnosisChild[0] : undefined;

		payload.main_disease_name =
			formData.icdChildData && formData.icdChildData.length > 0 ? formData.icdChildData[0].english_name : undefined;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
