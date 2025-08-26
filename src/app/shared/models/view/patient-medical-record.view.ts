import {  formatTime, parseDate } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IBucketAttachment } from "../interfaces/http/IBucketAttachment";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IPatientMedicalRecord } from "../interfaces/http/IPatientMedicalRecord";

export class PatientMedicalRecordViewModel extends ConcurrencyRequestV2 {
	record_name: string;
	record_type: IEnumData;
	uploaded_by_name: string;
	uploaded_by_id: string;
	document_ids: Array<IBucketAttachment>;
	addedFiles: Array<number>;
	note: string;
	uploaded_date_time: string | null;
	uploaded_date: string | null;
	uploaded_time: string | null;
	uploaded_by_organization_id: string;
	patient_name: string;
	patient_uuid: string;
	images: IBucketAttachment[];
	pin: string;

	static mapFromHttpModel(httpData: IPatientMedicalRecord): PatientMedicalRecordViewModel {
		let viewData = new PatientMedicalRecordViewModel();

		viewData.id = httpData.id;
		viewData.record_name = httpData.record_name;
		viewData.record_type = httpData.record_type;
		viewData.uploaded_by_name = httpData.uploaded_by_name;
		viewData.uploaded_by_id = httpData.uploaded_by_id;
		viewData.document_ids = Array.isArray(httpData.document_ids) ? httpData.document_ids : [];
		viewData.note = httpData.note;
		viewData.addedFiles = httpData.addedFiles;
		viewData.uploaded_date_time = httpData.uploaded_date_time? parseDate(httpData?.uploaded_date_time, "DD-MM-YYYY, HH:mm s","DD-MM-YYYY, HH:mm"):"";
		viewData.uploaded_date = httpData.uploaded_date_time
			? parseDate(httpData.uploaded_date_time.split(" ")[0], "DD-MM-YYYY", "YYYY-MM-DD")
			: "";
		viewData.uploaded_time = httpData.uploaded_date_time ? formatTime(httpData.uploaded_date_time.split(" ")[1]) : "";
		viewData.uploaded_by_organization_id = httpData.uploaded_by_organization_id;
		viewData.patient_name = httpData.patient_name;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.images = httpData.images;
		viewData.pin = httpData.pin;
		return viewData;
	}
}
