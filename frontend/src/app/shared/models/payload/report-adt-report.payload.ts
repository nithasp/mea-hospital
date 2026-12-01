import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";
import { ICommonDateFilter, ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

import { IReportAdtANReportFilters } from "../forms/report-adt-an-report-filters.form";

export interface IReportAdtReport extends ICommonFiltersV2 {
	date: Partial<ICommonDateFilter>;

	requested_by_institution: string | undefined;
	requested_by_department: Array<string> | undefined;
	requested_by_doctor: string | undefined;

	admitted_by_institution: string | undefined;
	admitted_by_department: Array<string> | undefined;
	admitted_by_doctor: string | undefined;

	admission_type: Array<number> | undefined;
	admit_status: Array<number> | undefined;
	room_type: Array<number> | undefined;
	thlang: boolean | undefined;
}

export class ReportAdtReportPayload implements IReportAdtReport {
	date: Partial<ICommonDateFilter>;
	requested_by_institution: string | undefined;
	requested_by_department: string[] | undefined;
	requested_by_doctor: string | undefined;

	admitted_by_institution: string | undefined;
	admitted_by_department: string[] | undefined;
	admitted_by_doctor: string | undefined;

	admission_type: number[] | undefined;
	admit_status: number[] | undefined;
	room_type: number[] | undefined;
	thlang: boolean | undefined;

	static mapFromFormModel(formData: FormGroup<IReportAdtANReportFilters>["value"]) {
		const payload: IReportAdtReport = new ReportAdtReportPayload();
		const admissionTypeStatuses = formData.admissionTypeStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.id!);

		const admitRequestStatuses = formData.admitRequestStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.id!);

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

		payload.requested_by_institution = formData.institutionUuid ? formData.institutionUuid : undefined;
		payload.requested_by_department = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.requested_by_doctor = formData.doctorUuid ? formData.doctorUuid : undefined;

		payload.admitted_by_institution = formData.admittedInstitutionUuid ? formData.admittedInstitutionUuid : undefined;
		payload.admitted_by_department = (formData.admittedDepartmentUuids ?? []).length
			? formData.admittedDepartmentUuids!
			: undefined;
		payload.admitted_by_doctor = formData.admittedDoctorUuid ? formData.admittedDoctorUuid : undefined;
		payload.admission_type =
			!formData.admissionTypeStatuses && admissionTypeStatuses?.length ? admissionTypeStatuses : undefined;
		payload.admit_status =
			!formData.admitRequestStatuses && admitRequestStatuses?.length ? admitRequestStatuses : undefined;
		payload.room_type = (formData.roomTypeIds ?? []).length ? formData.roomTypeIds! : undefined;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}
		return payload;
	}
}
