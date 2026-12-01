import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";

export interface IReportOpdAndIpdDoctorItemType {
	department: Array<string> | undefined;
	institution: Array<string> | undefined;
	doctor_uuid: Array<string> | undefined;

	order_start_date: string | undefined;
	order_end_date: string | undefined;
	thlang: boolean | null;
}

export class ReportOpdAndIpdDoctorItemTypePayload implements IReportOpdAndIpdDoctorItemType {
	department: string[] | undefined;
	institution: string[] | undefined;
	doctor_uuid: string[] | undefined;

	order_start_date: string | undefined;
	order_end_date: string | undefined;
	thlang: boolean | null;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdDoctorItemType = new ReportOpdAndIpdDoctorItemTypePayload();

		payload.department = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.institution = formData.institutionUuid ? [formData.institutionUuid] : undefined;
		payload.doctor_uuid = formData.doctorUuid ? [formData.doctorUuid] : undefined;

		payload.order_start_date =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.begin!);

		payload.order_end_date =
			formData.visitOrAdmitDateType === "Current Date"
				? formatDate(formData.visitOrAdmitExactDate!)
				: formatDate(formData.visitOrAdmitDateRange?.end!);

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		} else {
			payload.thlang = false;
		}

		return payload;
	}
}
