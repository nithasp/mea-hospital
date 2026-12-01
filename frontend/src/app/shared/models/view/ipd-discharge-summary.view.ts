import { concatDateTime, formatLocalDate, formatLocalDateTime, formatUTCDateAndTimeToLocal, parseDate } from "@shared/functions";
import { IConcurrencyRequestV2CamelCase } from "../interfaces/base/IConcurrencyV2CamelCase";
import { IIpdDischargeSummary } from "../interfaces/http/IIpdDischargeSummary";
import { EnumV2CamelCaseViewModel } from "./enum-v2-camel-case.view";
import { IPDDoctorPatientListViewModel } from "./ipd-doctor-patient-list.view";
import { AttachmentV2ViewModel } from "./attachementv2.view";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export interface IIpdDischargeSummaryView extends IConcurrencyRequestV2CamelCase {
	visitUuid: string | null;
	admission: IPDDoctorPatientListViewModel | null;
	documentNote: string | null;
	dischargeSummaryStatus: EnumV2CamelCaseViewModel | null;
	dischargeType: EnumV2CamelCaseViewModel | null;
	hospitalToTransfer: string | null;
	patientStatus: EnumV2CamelCaseViewModel | null;
	dischargeDate: string | null;
	dischargeTime: string | null;
	dischargeNote: string | null;
	approvedBy: string | null;
	approvedAt: string | null;
	initiatedBy: string | null;
	initiatedAt: string | null;
	completedBy: string | null;
	completedAt: string | null;
	reverseReason: string | null;
	deceasedOn: string | null;
	deceasedBy: string | null;
	dischargeOrder: Array<EnumV2CamelCaseViewModel> | null;
	images: Array<AttachmentV2ViewModel> | null;
}

export class IpdDischargeSummaryView implements IIpdDischargeSummaryView {
	visitUuid: string | null;
	admission: IPDDoctorPatientListViewModel | null;
	documentNote: string | null;
	dischargeSummaryStatus: EnumV2CamelCaseViewModel | null;
	dischargeType: EnumV2CamelCaseViewModel | null;
	hospitalToTransfer: string | null;
	patientStatus: EnumV2CamelCaseViewModel | null;
	dischargeDate: string | null;
	dischargeTime: string | null;
	dischargeNote: string | null;
	approvedBy: string | null;
	approvedAt: string | null;
	initiatedBy: string | null;
	initiatedAt: string | null;
	completedBy: string | null;
	completedAt: string | null;
	reverseReason: string | null;
	deceasedOn: string | null;
	deceasedBy: string | null;
	dischargeOrder: Array<EnumV2CamelCaseViewModel> | null;
	images: Array<AttachmentV2ViewModel> | null;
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

	static mapFromHttpModel(httpData: IIpdDischargeSummary): IIpdDischargeSummaryView {
		const viewData: IIpdDischargeSummaryView = new IpdDischargeSummaryView();


		viewData.id = httpData.id;
		viewData.isActive = httpData.is_active;
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;
		viewData.createdAt = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.createdBy = httpData.created_by;
		viewData.createdByName = httpData.created_by_name;
		viewData.updatedAt = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updatedBy = httpData.updated_by ?? null;
		viewData.updatedByName = httpData.updated_by_name ?? null;
		viewData.deletedAt = httpData.deleted_at ? formatLocalDateTime(httpData.deleted_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.deletedBy = httpData.deleted_by ?? null;
		viewData.deletedByName = httpData.deleted_by_name ?? null;

		viewData.visitUuid = httpData.visit_uuid;
		viewData.admission = httpData.admission ? IPDDoctorPatientListViewModel.mapFromHttpModel(httpData.admission) : null;
		viewData.documentNote = httpData.document_note;
		viewData.dischargeSummaryStatus = httpData.discharge_summary_status
			? EnumV2CamelCaseViewModel.mapFromHttpModel(httpData.discharge_summary_status)
			: null;
		viewData.dischargeType = httpData.discharge_type
			? EnumV2CamelCaseViewModel.mapFromHttpModel(httpData.discharge_type)
			: null;
		viewData.hospitalToTransfer = httpData.hospital_to_transfer;
		viewData.patientStatus = httpData.patient_status
			? EnumV2CamelCaseViewModel.mapFromHttpModel(httpData.patient_status)
			: null;
		viewData.dischargeDate = httpData.discharge_date;
    viewData.dischargeTime=formatUTCDateAndTimeToLocal(parseDate(httpData.discharge_date,DATE_PAYLOAD_FORMAT) ,httpData.discharge_time)[1];
		viewData.dischargeNote = httpData.discharge_note;
		viewData.approvedBy = httpData.approved_by;
		viewData.approvedAt = httpData.approved_at;
		viewData.initiatedBy = httpData.initiated_by;
		viewData.initiatedAt = httpData.initiated_at;
		viewData.completedBy = httpData.completed_by;
		viewData.completedAt = httpData.completed_at ? formatLocalDateTime(httpData.completed_at, "DD-MM-YYYY, HH:mm") : "";
		viewData.reverseReason = httpData.reverse_reason;
		viewData.deceasedOn = httpData.deceased_on;
		viewData.deceasedBy = httpData.deceased_by;
		viewData.dischargeOrder = httpData.discharge_order
			? httpData.discharge_order?.map(element => EnumV2CamelCaseViewModel.mapFromHttpModel(element)!)
			: null;
		viewData.images = (httpData.images ?? []).map(element => AttachmentV2ViewModel.mapFromHttpModel(element)) ?? [];

		return viewData;
	}
}
