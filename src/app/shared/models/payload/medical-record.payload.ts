import { MedicalRecordMgmtRequestFormModel } from "@shared/models/forms/medical-record-mgmt-request.form";

export class MedicalRecordPayload {
	idUlid: string;
	id: string;
	title: string;
	description: string;
	note: string;
	patientIdUlid: string;
	patientApptIdUlid: string;
	requiredFromDatetime: string;
	requiredToDatetime: string;
	orgIdUlid: string;
	msoIdUlid: string;
	msoDeptIdUlid: string;
	msoFacilityResourceIdUlid: string;
}

export class MedicalRecordStatusPayload {
	idUlid?: string;
	medicalRecordDocReqStatus: number;
	statusNote: string | null;

	static mapFromData(idUlid: string, status: number, note: string | null): MedicalRecordStatusPayload {
		const payload = new MedicalRecordStatusPayload();
		payload.idUlid = idUlid;
		payload.medicalRecordDocReqStatus = status;
		payload.statusNote = note;
		return payload;
	}
}

export class MedicalRecordMgmtRequestPayload {
	idUlid: string;
	patientIdUlid: string;
	requestId: string;
	note: string;
	orgIdUlid: string;
	msoIdUlid: string;
	msoDeptIdUlid: string;
	msoFacilityResourceIdUlid: string;
	// requiredFromDatetime: string;
	// requiredToDatetime: string;
	medicalRecordReqType: number;
	medicalRecordReqFrom: number;
  masWardId:string;

	static mapFromFormModel(formData: MedicalRecordMgmtRequestFormModel): MedicalRecordMgmtRequestPayload {
		const payload = new MedicalRecordMgmtRequestPayload();
		payload.idUlid = formData.medRecIdulid as string;
		payload.patientIdUlid = formData.patientId;
		payload.requestId = formData.requestId;
		payload.note = formData.note as string;
		payload.msoIdUlid = formData.institutionId;
		payload.msoDeptIdUlid = formData.departmentId;
		payload.msoFacilityResourceIdUlid = formData.stationId;
		// payload.requiredFromDatetime = getUTCDateTime(getLocalStartOfDay(formData.startDate));
		// payload.requiredToDatetime = getUTCDateTime(getLocalEndOfDay(formData.endDate));
		payload.medicalRecordReqType = formData.requestTypeId;
		payload.medicalRecordReqFrom = formData.requestFromId;
    payload.masWardId=formData.wardId;
		return payload;
	}
}
