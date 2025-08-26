import { formatLocalDateTime } from "@shared/functions";

import { IConcurrencyRequestV2CamelCase } from "../interfaces/base/IConcurrencyV2CamelCase";
import { IReportDownloadDetail } from "../interfaces/http/IReportDownloadDetail";

export interface IReportDownloadedReportView extends IConcurrencyRequestV2CamelCase {
	reportName: string;
	canDownloadStatus: string;
	bucketId: number;
	staffName: string;
	staffUuid: string;
	errorReason: string | null;
}

export class ReportDownloadedReportViewModel implements IReportDownloadedReportView {
	id: number;
	isActive: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	createdAt: string | null;
	createdBy: string | null;
	createdByName: string | null;
	updatedAt: string | null;
	updatedBy: string | null;
	updatedByName: string | null;
	deletedAt: string | null;
	deletedBy: string | null;
	deletedByName: string | null;

	reportName: string;
	canDownloadStatus: string;
	bucketId: number;
	staffName: string;
	staffUuid: string;
	errorReason: string | null;
	filter?: any | null;

	static mapFromHttpModel(httpData: IReportDownloadDetail): IReportDownloadedReportView {
		const viewData = new ReportDownloadedReportViewModel();

		viewData.id = httpData.id;
		viewData.isActive = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.createdAt = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY HH:mm") : "";
		viewData.createdBy = httpData.created_by;
		viewData.createdByName = httpData.created_by_name;
		viewData.updatedAt = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updatedBy = httpData.updated_by ?? null;
		viewData.updatedByName = httpData.updated_by_name ?? null;
		viewData.deletedAt = httpData.deleted_at ? formatLocalDateTime(httpData.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deletedBy = httpData.deleted_by ?? null;
		viewData.deletedByName = httpData.deleted_by_name ?? null;

		viewData.reportName = httpData.report_name;
		viewData.canDownloadStatus = httpData.status;
		viewData.bucketId = httpData.bucket_id;
		viewData.staffName = httpData.staff_name;
		viewData.staffUuid = httpData.staff_uuid;
		viewData.errorReason = httpData.error_reason;

		viewData.filter = httpData.filter;

		return viewData;
	}
}
