import { FormGroup } from "@angular/forms";
import { formatDate } from "@shared/functions";
import { ICommonDateFilter, ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

import { IReportAppointmentReportFilters } from "../forms/report-appointment-report-filters.form";

export interface IReportAppointmentReport extends ICommonFiltersV2 {
	hospital_uuid: string | undefined;
	department_uuid: Array<string> | undefined;
	station_uuid: Array<string> | undefined;
	appointment_status: Array<string> | undefined;
	appointment_date?: Partial<ICommonDateFilter>;
	visit_date?: Partial<ICommonDateFilter>;
	thlang: boolean | undefined;
}

export class ReportAppointmentReportPayload implements IReportAppointmentReport {
	hospital_uuid: string | undefined;
	department_uuid: string[] | undefined;
	station_uuid: string[] | undefined;
	appointment_status: string[] | undefined;
	appointment_date?: Partial<ICommonDateFilter>;
	visit_date?: Partial<ICommonDateFilter>;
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

	thlang: boolean | undefined;

	static mapFromFormModel(
		formData: FormGroup<IReportAppointmentReportFilters>["value"]
	): ReportAppointmentReportPayload {
		const payload: IReportAppointmentReport = new ReportAppointmentReportPayload();
		const appointmentStatuses = formData.appointmentStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);

		payload.appointment_date =
			formData.appointmentDateType === "Current Date"
				? {
						type: "exact",
						date: formatDate(formData.appointmentExactDate!)
				  }
				: {
						type: "range",
						date_from: formatDate(formData.appointmentDateRange?.begin!),
						date_to: formatDate(formData.appointmentDateRange?.end!)
				  };
		payload.hospital_uuid = formData.institutionUuid ?? undefined;
		payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		payload.appointment_status = appointmentStatuses?.length ? appointmentStatuses : undefined;
		payload.visit_date =
			formData.visitDateType === "Current Date"
				? formData.visitExactDate
					? {
							type: "exact",
							date: formatDate(formData.visitExactDate!)
					  }
					: undefined
				: formData.visitDateRange?.begin || formData.visitDateRange?.end
				? {
						type: "range",
						date_from: formatDate(formData.visitDateRange?.begin!),
						date_to: formatDate(formData.visitDateRange?.end!)
				  }
				: undefined;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}

export interface IReportAppointmentStatisticReport extends ICommonFiltersV2 {
	institution_uuid: string | undefined;
	department_uuid: Array<string> | undefined;
	station_uuid: Array<string> | undefined;
	appointment_status: Array<string> | undefined;
	appointment_date?: Partial<ICommonDateFilter>;
	visit_date?: Partial<ICommonDateFilter>;
	thlang: boolean | undefined;
	view_by: string | undefined;
	doctor_uuid: string | undefined;
}

export class ReportAppointmentStatisticReportPayload implements IReportAppointmentStatisticReport {
	view_by: string | undefined;
	date?: Partial<ICommonDateFilter>;
	appointment_date?: Partial<ICommonDateFilter>;
	visit_date?: Partial<ICommonDateFilter>;
	institution_uuid: string | undefined;
	department_uuid: string[] | undefined;
	station_uuid: string[] | undefined;
	doctor_uuid: string | undefined;
	appointment_status: string[] | undefined;

	thlang: boolean | undefined;
	sort_as?: string | undefined;
	sort_on?: string | undefined;
	page_no?: number | undefined;
	page_size?: number | undefined;

	static mapFromFormModel(
		formData: FormGroup<IReportAppointmentReportFilters>["value"]
	): ReportAppointmentStatisticReportPayload {
		const payload: IReportAppointmentStatisticReport = new ReportAppointmentStatisticReportPayload();
		const appointmentStatuses = formData.appointmentStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);

		payload.appointment_date =
			formData.appointmentDateType === "Current Date"
				? {
						type: "exact",
						date: formatDate(formData.appointmentExactDate!)
				  }
				: {
						type: "range",
						date_from: formatDate(formData.appointmentDateRange?.begin!),
						date_to: formatDate(formData.appointmentDateRange?.end!)
				  };
		payload.institution_uuid = formData.institutionUuid ?? undefined;
		payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		payload.doctor_uuid = formData.doctorUuid ?? undefined;
		payload.appointment_status = appointmentStatuses?.length ? appointmentStatuses : undefined;

		payload.visit_date =
			formData.visitDateType === "Current Date"
				? formData.visitExactDate
					? {
							type: "exact",
							date: formatDate(formData.visitExactDate!)
					  }
					: undefined
				: formData.visitDateRange?.begin || formData.visitDateRange?.end
				? {
						type: "range",
						date_from: formatDate(formData.visitDateRange?.begin!),
						date_to: formatDate(formData.visitDateRange?.end!)
				  }
				: undefined;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		payload.view_by = formData.report_type ?? undefined;
		payload.sort_as = "asc";
		payload.sort_on = "appointment_date";

		return payload;
	}
}

export class ReportAppointmentPreOrderPayload {
	appointment_date_start: string;
	appointment_date_end: string;
	institution_uuid: string | undefined;
	department_uuid?: string[] | undefined;
	station_uuid?: string[] | undefined;
	doctor_uuid?: string | undefined;
	appointment_status?: string[] | undefined;
	item_type?: string[] | undefined;

	thlang?: boolean | undefined;

	static mapFromFormModel(
		formData: FormGroup<IReportAppointmentReportFilters>["value"]
	): ReportAppointmentPreOrderPayload {
		const payload: ReportAppointmentPreOrderPayload = new ReportAppointmentPreOrderPayload();
		const appointmentStatuses = formData.appointmentStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.label!);
		const itemTypeStatuses: any = formData.itemTypeStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.value!);

		payload.appointment_date_start =
			formData.appointmentDateType === "Current Date"
				? formatDate(formData.appointmentExactDate!)
				: formatDate(formData.appointmentDateRange?.begin!);
		payload.appointment_date_end =
			formData.appointmentDateType === "Current Date"
				? formatDate(formData.appointmentExactDate!)
				: formatDate(formData.appointmentDateRange?.end!);

		payload.institution_uuid = formData.institutionUuid ?? undefined;
		payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.station_uuid = (formData.stationUuids ?? []).length ? formData.stationUuids! : undefined;
		payload.doctor_uuid = formData.doctorUuid ?? undefined;
		payload.appointment_status = appointmentStatuses?.length ? appointmentStatuses : undefined;
		payload.item_type = itemTypeStatuses?.length ? itemTypeStatuses : undefined;

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}

		return payload;
	}
}
