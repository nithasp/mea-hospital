import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import {
	IChiefComplaintAndPresentIllness,
	IDiagnosis,
	IPatientExaminationDiagnosis,
	IPhysicalExamination,
	IProgressNote
} from "@shared/models/interfaces/http/IChiefComplaint";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";

import { VisitViewModel } from "./visit.view";

export class PatientExaminationDiagnosisViewModel {
	chiefComplaint: ChiefComplaintViewModel;
	physicalExamination: PhysicalExaminationViewModel;
	diagnosis: DiagnosisViewModel;
	progressNote: ProgressNoteViewModel;

	static mapForViewModel(httpData: IPatientExaminationDiagnosis): PatientExaminationDiagnosisViewModel {
		const viewData = new PatientExaminationDiagnosisViewModel();
		// viewData.chiefComplaint =
		// httpData?.chiefComplaint && ChiefComplaintViewModel.mapForViewModel(httpData?.chiefComplaint);
		viewData.physicalExamination =
			httpData?.physicalExamination && PhysicalExaminationViewModel.mapForViewModel(httpData?.physicalExamination);
		viewData.diagnosis = httpData?.diagnosis && DiagnosisViewModel.mapForViewModel(httpData?.diagnosis);
		viewData.progressNote = httpData?.progressNote && ProgressNoteViewModel.mapForViewModel(httpData?.progressNote);
		return viewData;
	}
}

export class ChiefComplaintViewModel {
	chiefComplaint: string;
	presentIllness: string;
	chiefComplaintUpdatedBy: IRecordedBy;
	presentIllnessUpdatedBy: IRecordedBy;
	presentIllnessUpdatedAt: string;
	chiefComplaintUpdatedAt: string;

	static mapForViewModel(httpData: IChiefComplaintAndPresentIllness): ChiefComplaintViewModel {
		const viewData = new ChiefComplaintViewModel();
		if (httpData?.chiefComplaint?.chiefComplaint) {
			viewData.chiefComplaint = httpData?.chiefComplaint?.chiefComplaint;
			viewData.chiefComplaintUpdatedAt = httpData?.chiefComplaint?.updatedAt;
			viewData.chiefComplaintUpdatedBy = httpData?.chiefComplaint?.updatedBy;
		}
		if (httpData?.presentIllness?.presentIllness) {
			viewData.presentIllness = httpData?.presentIllness?.presentIllness;
			viewData.presentIllnessUpdatedAt = httpData?.presentIllness?.updatedAt;
			viewData.presentIllnessUpdatedBy = httpData?.presentIllness?.updatedBy;
		}
		return viewData;
	}
}

export class PhysicalExaminationViewModel {
	templateId: string;
	examinationNote: string;
	description: string;
	canvas: string;

	static mapForViewModel(httpData: IPhysicalExamination): PhysicalExaminationViewModel {
		const viewData = new PhysicalExaminationViewModel();
		viewData.templateId = httpData?.templateId;
		viewData.examinationNote = httpData?.examinationNote;
		viewData.description = httpData?.description;
		viewData.canvas = httpData?.canvas;
		return viewData;
	}
}

export class DiagnosisViewModel {
	type: string;
	idUlid?: string;
	note: string;
	isLock: boolean;
	showNote: boolean;
	title: string;
	icdType?: string;
	recordedAt: string;
	recorderBy: IDoctorInfo;
	diagnosisType: number;
	diagnosisTypeValue: string;
	patientVisitIdUlid: string;
	patientIdUlid: string;
	recordVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;
	borderColor: string | null;
	visitDateTime: string;
	patientVisit: VisitViewModel | null;
	// used for re-diagnosis
	dateTime?: string;
	visitId?: string;
	isSelected?: boolean;
	isCurrent: boolean;

	static mapForViewModel(httpData: IDiagnosis): DiagnosisViewModel {
		const viewData = new DiagnosisViewModel();
		viewData.type = httpData?.type;
		viewData.idUlid = httpData?.idUlid;
		viewData.note = httpData?.note;
		viewData.isLock = httpData?.isActivated || false;
		viewData.showNote = !!viewData.note || false;
		viewData.title = httpData?.title;
		viewData.icdType = httpData.icdType as string;
		viewData.recordedAt = httpData?.recordedAt;
		viewData.recorderBy = httpData?.recorderBy;
		viewData.diagnosisType = httpData?.diagnosisType?.idInt;
		viewData.diagnosisTypeValue = httpData?.diagnosisType?.label;
		viewData.isSelected = !viewData.isLock;
		viewData.patientVisitIdUlid = httpData?.patientVisitIdUlid;
		viewData.patientIdUlid = httpData?.patientIdUlid;
		viewData.patientVisit = httpData?.patientVisit ? VisitViewModel.mapForMinifiedView(httpData.patientVisit) : null;
		viewData.visitDateTime = viewData.patientVisit?.startDateTime as string;
		viewData.visitId = viewData?.patientVisit?.visitId.toString();
		viewData.recordVersion = httpData?.recordVersion;
		viewData.updatedBy = httpData?.updatedBy;
		viewData.updatedAt = httpData?.updatedAt;
		if (viewData.diagnosisTypeValue === DiagnosisTypeEnum.PRINCIPLE_DIAGNOSIS)
			viewData.borderColor = "border-primary-default";
		else if (viewData.diagnosisTypeValue === DiagnosisTypeEnum.CHRONIC_DISEASE)
			viewData.borderColor = "border-warn-default";
		else viewData.borderColor = null;
		return viewData;
	}
}

export class ProgressNoteViewModel {
	subjective: string;
	objective: string;
	assessment: string;
	plan: string;

	static mapForViewModel(httpData: IProgressNote): ProgressNoteViewModel {
		const viewData = new ProgressNoteViewModel();
		viewData.subjective = httpData?.subjective;
		viewData.objective = httpData?.objective;
		viewData.assessment = httpData?.assessment;
		viewData.plan = httpData?.plan;
		return viewData;
	}
}

export class ReDiagnosisViewModel {
	dateTime: string;
	visitId: string;
	diagnosisData: DiagnosisViewModel[];

	static mapForViewModel(httpData: DiagnosisViewModel[]) {
		const viewData = new ReDiagnosisViewModel();
		viewData.dateTime = httpData[0]?.recordedAt;
		viewData.visitId = httpData[0]?.visitId as string;
		viewData.diagnosisData = httpData;
		return viewData;
	}
}
