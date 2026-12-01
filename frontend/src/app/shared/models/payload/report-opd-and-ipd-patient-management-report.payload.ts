import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";

import { IReportOpdAndIpdReportFilters } from "../forms/report-opd-report-filters.form";

export interface IReportOpdAndIpdPatientManagementReport {
	consult_date: string | undefined;
	department: Array<string> | undefined;
	target_nurse_station: Array<string> | undefined;
	requested_by: string | undefined;
	consulting_doctor: string | undefined;
	payment_type_id: string[] | undefined;

	thlang: boolean | undefined;
}

export class ReportOpdAndIpdPatientManagementPayload implements IReportOpdAndIpdPatientManagementReport {
	consult_date: string | undefined;
	department: string[] | undefined;
	target_nurse_station: string[] | undefined;
	requested_by: string | undefined;
	consulting_doctor: string | undefined;
	payment_type_id: string[] | undefined;
	thlang: boolean | undefined;

	static mapFromFormModel(formData: FormGroup<IReportOpdAndIpdReportFilters>["value"]) {
		const payload: IReportOpdAndIpdPatientManagementReport = new ReportOpdAndIpdPatientManagementPayload();

		payload.department = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.target_nurse_station = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		payload.consulting_doctor = formData.doctorUuid ? formData.doctorUuid : undefined;
		payload.requested_by = formData.requestdoctorUuid ?? undefined;
		payload.consult_date = formData.orderDateExactDate ? formatDate(formData.orderDateExactDate!) : undefined;

		const patientType =
			formData.patientManagementTypeConsult || formData.patientManagementTypeTransfer
				? [
						formData.patientManagementTypeConsult ? "consult" : "",
						formData.patientManagementTypeTransfer ? "transfer" : ""
				  ]
				: undefined;
		payload.payment_type_id = patientType ? patientType.filter(element => element.length) : undefined;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
