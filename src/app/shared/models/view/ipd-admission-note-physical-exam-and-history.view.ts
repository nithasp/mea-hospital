import { concatDateTime, formatLocalDate, formatLocalDateTime, formatTime, parseDate } from "@shared/functions";
import { IConcurrencyRequestV2CamelCase } from "../interfaces/base/IConcurrencyV2CamelCase";
import { IIpdAdmissionNotePhysicalExamAndHistory } from "../interfaces/http/IIpdAdmissionNotePhysicalExamAndHistory";
import { DiagnosisViewModel } from "./examination-note.view";
import { WardSetupWardViewModel } from "./ward-setup-ward-view";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT, TIME_RESPONSE_FORMAT } from "@shared/constants/date-time";

export interface IIpdAdmissionNotePhysicalExamAndHistoryView extends IConcurrencyRequestV2CamelCase {
	patientName: string | null;
	patientUuid: string | null;
	staffUuid: string | null;
	age: number | null;
	hospitalUuid: string | null;
	admissionNumber: string | null;
	admissionTime: string | null;
	admissionDate: string | null;
	temperature: number | null;
	pr: number | null;
	rr: number | null;
	bpSystolic: number | null;
	bpDiastolic: number | null;
	chiefComplaint: string | null;
	presentIllness: string | null;
	pastHistory: string | null;
	patientFamilyHistory: string | null;
	drugAllergy: string | null;
	preAdmissionResult: string | null;
	recordedBy: string | null;
	ward: any | null;
	roomInfo: any | null;
	diagnosis: DiagnosisViewModel[] | null;
}

export class IpdAdmissionNotePhysicalExamAndHistoryView implements IIpdAdmissionNotePhysicalExamAndHistoryView {
	patientName: string | null;
	patientUuid: string | null;
	staffUuid: string | null;
	age: number | null;
	hospitalUuid: string | null;
	admissionNumber: string | null;
	admissionTime: string | null;
	admissionDate: string | null;
	temperature: number | null;
	pr: number | null;
	rr: number | null;
  bpSystolic: number | null;
	bpDiastolic: number | null;
	chiefComplaint: string | null;
	presentIllness: string | null;
	pastHistory: string | null;
	patientFamilyHistory: string | null;
	drugAllergy: string | null;
	preAdmissionResult: string | null;
	recordedBy: string | null;
	ward: any;
	roomInfo: any;
	diagnosis: DiagnosisViewModel[] | null;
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

	static mapFromHttpModel(httpData: IIpdAdmissionNotePhysicalExamAndHistory) {
		const viewData: IIpdAdmissionNotePhysicalExamAndHistoryView = new IpdAdmissionNotePhysicalExamAndHistoryView();
    const formattedDateTime=httpData.admission_date && httpData.admission_time ? concatDateTime(httpData.admission_date ,httpData.admission_time ):"";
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

		viewData.patientName = httpData.patient_name;
		viewData.patientUuid = httpData.patient_uuid;
		viewData.staffUuid = httpData.staff_uuid;
		viewData.age = httpData.age;
		viewData.hospitalUuid = httpData.hospital_uuid;
		viewData.admissionNumber = httpData.admission_number;
		viewData.admissionTime = formatLocalDate(formattedDateTime,TIME_PAYLOAD_FORMAT);
		viewData.admissionDate = httpData.admission_date ? parseDate(httpData.admission_date, DATE_PAYLOAD_FORMAT) : null;
		viewData.temperature = httpData.temperature;
		viewData.pr = httpData.pr;
		viewData.rr = httpData.rr;
		viewData.bpSystolic = httpData.bp_systolic;
		viewData.bpDiastolic = httpData.bp_diastolic;
		viewData.chiefComplaint = httpData.chief_complaint;
		viewData.presentIllness = httpData.present_illness;
		viewData.pastHistory = httpData.past_history;
		viewData.patientFamilyHistory = httpData.patient_family_history;
		viewData.drugAllergy = httpData.drug_allergy;
		viewData.preAdmissionResult = httpData.pre_admission_result;
		viewData.recordedBy = httpData.recorded_by;
		viewData.ward = httpData.ward ? WardSetupWardViewModel.mapFromHttpModel(httpData.ward) : null;
		viewData.roomInfo = httpData.room_info;
		viewData.diagnosis = httpData.diagnosis?.map(element => DiagnosisViewModel.mapFromHttpModel(element)) ?? [];

		return viewData;
	}
}
