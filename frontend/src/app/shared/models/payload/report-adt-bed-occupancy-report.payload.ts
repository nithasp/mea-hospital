import { FormGroup } from "@angular/forms";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

import { IReportAdtANReportFilters } from "../forms/report-adt-an-report-filters.form";

export interface IReportAdtBedOccupancyReport extends ICommonFiltersV2 {
	thlang: boolean;
	institution_uuid: string | undefined;
	department_uuid: Array<string> | undefined;
	ward_ids: Array<number> | undefined;
	bed_occupancy: Array<string> | undefined;
	bed_status: Array<number> | undefined;
}

export class ReportAdtBedOccupancyReportPayload implements IReportAdtBedOccupancyReport {
	thlang: boolean;
	institution_uuid: string | undefined;
	department_uuid: string[] | undefined;
	ward_ids: Array<number> | undefined;
	bed_occupancy: Array<string> | undefined;
	bed_status: Array<number> | undefined;

	static mapFromFormModel(formData: FormGroup<IReportAdtANReportFilters>["value"]): ReportAdtBedOccupancyReportPayload {
		const payload: IReportAdtBedOccupancyReport = new ReportAdtBedOccupancyReportPayload();
		const occupancyStatuses: any = formData.occupancyStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.value.toString());
		const bedStatuses: any = formData.bedStatuses
			?.filter(element => element.checked)
			.map(element => element.metaData?.id);

		if (formData.reportSelectedLangs && formData.reportSelectedLangs === "th") {
			payload.thlang = true;
		}
		payload.institution_uuid = (formData.institutionUuid ?? []).length ? formData.institutionUuid! : undefined;
		payload.department_uuid = (formData.departmentUuids ?? []).length ? formData.departmentUuids! : undefined;
		payload.ward_ids = (formData.wardIds ?? []).length ? formData.wardIds! : undefined;
		payload.bed_occupancy = !formData.occupancyStatusAll && occupancyStatuses?.length ? occupancyStatuses : undefined;
		payload.bed_status = !formData.bedStatusAll && bedStatuses?.length ? bedStatuses : undefined;

		return payload;
	}
}
