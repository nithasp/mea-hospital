import { Injectable } from "@angular/core";
import { IpdAdmissionNoteInitialPatientAssessmentFormPayload } from "@shared/models/payload/ipd-admission-note-initial-patient-assessment-form.payload";
import { IpdAdmissionNoteHttpService } from "../http/ipd-admission-note-http.service";
import { Observable, map } from "rxjs";
import { IpdAdmissionNoteInitialPatientAssessmentFormViewModel } from "@shared/models/view/ipd-admission-note-initial-patient-assessment-form.view";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IpdAdmissionNotePhysicalExamAndHistoryPayload } from "@shared/models/payload/ipd-admission-note-physical-exam-and-history.payload";
import {
	IIpdAdmissionNotePhysicalExamAndHistoryView,
	IpdAdmissionNotePhysicalExamAndHistoryView
} from "@shared/models/view/ipd-admission-note-physical-exam-and-history.view";
import { ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ChronicDiseaseViewModel } from "@shared/models/view/chronic-disease.view";
import { AllergyViewModel } from "@shared/models/view/patient-health-status.view";
import { PatientFamilyHistoryViewModel } from "@shared/models/view/patient-family-history.view";

@Injectable()
export class IpdAdmissionNoteWrapperService {
	constructor(private _ipdAdmissionNoteHttpService: IpdAdmissionNoteHttpService) {}

	getInitialPatientAssessments(
		admissionId: number
	): Observable<IpdAdmissionNoteInitialPatientAssessmentFormViewModel[]> {
		return this._ipdAdmissionNoteHttpService.getInitialPatientAssessments(admissionId).pipe(
			map(response => {
				if (!response?.length) return [];
				const formattedContent = response?.map(item =>
					IpdAdmissionNoteInitialPatientAssessmentFormViewModel.mapFromHttpModel(item)
				);
				return formattedContent;
			})
		);
	}

	addInitialPatientAssessmentForm(payload: IpdAdmissionNoteInitialPatientAssessmentFormPayload) {
		return this._ipdAdmissionNoteHttpService.addInitialPatientAssessmentForm(payload);
	}

	updateInitialPatientAssessmentForm(payload: IpdAdmissionNoteInitialPatientAssessmentFormPayload, id: number) {
		return this._ipdAdmissionNoteHttpService.updateInitialPatientAssessmentForm(payload, id);
	}

	printInitialPatientAssessmentForm(
		id: number,
		bedId: number
	): Observable<
		IBaseV2<{
			pdf: any;
		}>
	> {
		return this._ipdAdmissionNoteHttpService.printInitialPatientAssessmentForm(id, bedId).pipe(
			map(res => {
				return {
					...res,
					data: {
						pdf: res.data.Pdf
					}
				};
			})
		);
	}

	getPhysicalExamAndHistory(admissionNo: string): Observable<IIpdAdmissionNotePhysicalExamAndHistoryView[]> {
		return this._ipdAdmissionNoteHttpService.getPhysicalExamAndHistory(admissionNo).pipe(
			map(response => {
				if (!response?.length) return [];

				const formattedContent = response?.map(item =>
					IpdAdmissionNotePhysicalExamAndHistoryView.mapFromHttpModel(item)
				);

				return formattedContent;
			})
		);
	}

	addPhysicalExamAndHistory(payload: IpdAdmissionNotePhysicalExamAndHistoryPayload) {
		return this._ipdAdmissionNoteHttpService.addPhysicalExamAndHistory(payload);
	}

	updatePhysicalExamAndHistory(payload: IpdAdmissionNotePhysicalExamAndHistoryPayload) {
		return this._ipdAdmissionNoteHttpService.updatePhysicalExamAndHistory(payload);
	}

	printPhysicalExamAndHistory(id: number): Observable<
		IBaseV2<{
			pdf: any;
		}>
	> {
		return this._ipdAdmissionNoteHttpService.printPhysicalExamAndHistory(id);
	}

	getOpdExaminationNote(visitUlid: string): Observable<ExaminationNoteViewModel> {
		return this._ipdAdmissionNoteHttpService
			.getOpdExaminationNote(visitUlid)
			.pipe(map(response => ExaminationNoteViewModel.mapFromHttpModel(response.examination_note ?? {})));
	}

	getPatientPastHistory(patientId: string): Observable<IPageableData<ChronicDiseaseViewModel>> {
		return this._ipdAdmissionNoteHttpService.getPatientPastHistory(patientId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => ChronicDiseaseViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getPatientAllergy(patientId: string): Observable<IPageableData<AllergyViewModel>> {
		return this._ipdAdmissionNoteHttpService.getPatientAllergy(patientId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => AllergyViewModel.mapFormViewModel(item));
				return { items: data, ...pagination };
			})
		);
	}

  getFamilyHistory(patientId: string): Observable<PatientFamilyHistoryViewModel> {
		return this._ipdAdmissionNoteHttpService
			.getFamilyHistory(patientId)
			.pipe(map(response => PatientFamilyHistoryViewModel.mapFromHttpModel(response)));
	}
}
