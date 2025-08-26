import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions";
import { IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IChronicDisease } from "@shared/models/interfaces/http/IChronicDisease";
import { IExaminationNote } from "@shared/models/interfaces/http/IExaminationNote";
import { IIpdAdmissionNoteInitialPatientAssessment } from "@shared/models/interfaces/http/IIpdAdmissionNoteInitialPatientAssessment";
import { IIpdAdmissionNotePhysicalExamAndHistory } from "@shared/models/interfaces/http/IIpdAdmissionNotePhysicalExamAndHistory";
import { IPatientFamilyHistory } from "@shared/models/interfaces/http/IPatientFamilyHistory";
import { IAllergy } from "@shared/models/interfaces/http/IPatientHealthStatus";
import { IpdAdmissionNoteInitialPatientAssessmentFormPayload } from "@shared/models/payload/ipd-admission-note-initial-patient-assessment-form.payload";
import { IpdAdmissionNotePhysicalExamAndHistoryPayload } from "@shared/models/payload/ipd-admission-note-physical-exam-and-history.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { Observable, map } from "rxjs";

@Injectable()
export class IpdAdmissionNoteHttpService {
	constructor(private _baseGatewayHttpService: BaseGatewayHttpService, private _baseHttpService: BaseHttpService) {}

	getInitialPatientAssessments(admissionId: number): Observable<IIpdAdmissionNoteInitialPatientAssessment[]> {
		return this._baseGatewayHttpService
			.getWrapper<IBaseV2<Array<IIpdAdmissionNoteInitialPatientAssessment>>>(
				`admission/ipd/note/${admissionId}`,
				ErrorHandlerEnum.IPD_ADMISSION_NOTE_INITIAL_PATIENT_ASSESSMENT_FORM
			)
			.pipe(map(response => response?.data));
	}

	addInitialPatientAssessmentForm(payload: IpdAdmissionNoteInitialPatientAssessmentFormPayload): Observable<string> {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`admission/ipd/note`, payload)
			.pipe(map(response => response?.data));
	}

	updateInitialPatientAssessmentForm(
		payload: IpdAdmissionNoteInitialPatientAssessmentFormPayload,
		id: number
	): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`admission/ipd/note/${id}`, payload)
			.pipe(map(response => response?.data));
	}

	printInitialPatientAssessmentForm(id: number, bedId: number): Observable<IBaseV2<{ Pdf: any }>> {
		return this._baseGatewayHttpService.post(`admission/note/print/${id}`, { bed_id: bedId });
	}

	getPhysicalExamAndHistory(admissionNo: string): Observable<IIpdAdmissionNotePhysicalExamAndHistory[]> {
		return this._baseGatewayHttpService
			.getWrapper<IBaseV2<Array<IIpdAdmissionNotePhysicalExamAndHistory>>>(
				`admission-note/ipd/list`,
				ErrorHandlerEnum.IPD_ADMISSION_NOTE_PHYSICAL_EXAM_AND_HISTORY,
				setFilter({ admission_number: admissionNo })
			)
			.pipe(map(response => (Array.isArray(response?.data) ? response?.data : [])));
	}

	addPhysicalExamAndHistory(payload: IpdAdmissionNotePhysicalExamAndHistoryPayload): Observable<string> {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`admission-note/ipd`, payload)
			.pipe(map(response => response?.data));
	}

	updatePhysicalExamAndHistory(payload: IpdAdmissionNotePhysicalExamAndHistoryPayload): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`admission-note/ipd`, payload)
			.pipe(map(response => response?.data));
	}

	printPhysicalExamAndHistory(id: number): Observable<IBaseV2<{ pdf: any }>> {
		return this._baseGatewayHttpService.get(`admission-note/ipd/print/${id}`);
	}

	getOpdExaminationNote(visitUlid: string): Observable<{ examination_note: IExaminationNote }> {
		return this._baseHttpService
			.get<IBaseV2<{ examination_note: IExaminationNote }>>(`patient-profile/visit/${visitUlid}/examination-note`)
			.pipe(map(response => response.data));
	}

	getPatientPastHistory(patientId: string): Observable<IPageableData<IChronicDisease>> {
		return this._baseHttpService
			.get<IBase<IPageableData<IChronicDisease>>>(`patients/${patientId}/histories`)
			.pipe(map(response => response?.data));
	}

	getPatientAllergy(patientId: string): Observable<IPageableData<IAllergy>> {
		return this._baseHttpService
			.get<IBase<IPageableData<IAllergy>>>(`patients/${patientId}/allergies`)
			.pipe(map(response => response?.data));
	}

  getFamilyHistory(patientId: string): Observable<IPatientFamilyHistory> {
		return this._baseHttpService
			.get<IBase<IPatientFamilyHistory>>(`patients/${patientId}/family-history`)
			.pipe(map(response => response?.data));
	}
}
