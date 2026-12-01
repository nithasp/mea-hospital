import { FormGroup } from "@angular/forms";
import { IIpdDischargeSummaryForm } from "../forms/ipd-discharge-summary.form";
import { concatLocalDateTime, formatDate, getCurrentDateTime } from "@shared/functions";
import { DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class IpdDischargeSummaryPayload {
	visit_uuid: string;
	admission_id: number;
	document_note: string | null;
	patient_status: number;
	discharge_date: string | null;
	discharge_time: string | null;
	discharge_order: Array<number> | null;
	discharge_type: number;
	hospital_to_transfer: string | null;
	discharge_note: string | null;
	approved_by: string | null;
	approved_at: string;
	deceased_date_time: string | null;
	upload_bucket_id_list: number[];

	static mapFromFormModel(
		formData: FormGroup<IIpdDischargeSummaryForm>["value"],
		admission_id: number,
		visitUuid: string
	): IpdDischargeSummaryPayload {
		const payload: IpdDischargeSummaryPayload = new IpdDischargeSummaryPayload();
		const dischargeOrders =
			formData.dischargeOrders?.filter(element => element.checked).map(element => element.metaData!.id) ?? [];

      const formattedDateTime=formData.dischargeDate && formData.dischargeTime
      ? concatLocalDateTime(formData.dischargeDate,formData.dischargeTime):"";
		payload.visit_uuid = visitUuid;
		payload.admission_id = admission_id;
		payload.document_note = formData.uploadDocumentNote ?? null;
		payload.patient_status = formData.patientStatusOnDischarge!;
		payload.discharge_date = formData.dischargeDate ? formatDate(formData.dischargeDate, DAYJS_DATE_FORMAT) : null;
    payload.discharge_time=formatDate(formattedDateTime,TIME_PAYLOAD_FORMAT)
		payload.discharge_order = dischargeOrders;
		payload.discharge_type = formData.dischargeType!;
		payload.hospital_to_transfer = formData.nameOfTheHospitalToTransfer ?? null;
		payload.discharge_note = formData.dischargeNote ?? null;
		payload.approved_by = formData.doctorUuid ?? null;
		payload.approved_at = formatDate(getCurrentDateTime(), "DD-MM-YYYY HH:mm:ss");
		payload.deceased_date_time = formData.deadDate
			? `${formatDate(formData.deadDate!, DAYJS_DATE_FORMAT)} ${(formData.deadTime ?? "00:00") + ":00"}`
			: null;
		payload.upload_bucket_id_list = formData.uploadedDocuments?.length
			? formData.uploadedDocuments.filter(element => element.is_active !== 0).map(element => element.id)
			: [];

		return payload;
	}
}
