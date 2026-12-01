import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IInsuranceCcPlans } from "@shared/models/interfaces/http/IPaymentTypes";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { DiagnosisViewModel } from "@shared/models/view/chief-complaint.view";

import { IVisitMinified } from "./IVisit";
import { Person } from "@shared/models/view/person.view";

export interface IPatientExaminationDiagnosis {
	chiefComplaint: IChiefComplaint;
	physicalExamination: IPhysicalExamination;
	diagnosis: IDiagnosis;
	progressNote: IProgressNote;
}

export interface IChiefComplaint {
	idInt: number;
	patientVisitIdUlid: string;
	chiefComplaint?: string;
	presentIllness?: string;
	recordVersion: number;
	updatedAt: string;
	updatedBy: IRecordedBy;
}

export interface IChiefComplaintAndPresentIllness {
	patientVisitIdUlid: string;
	chiefComplaint: IChiefComplaint;
	presentIllness: IChiefComplaint;
}

export interface IPhysicalExamination {
	templateId: string;
	examinationNote: string;
	description: string;
	canvas: string;
	updatedBy: IRecordedBy;
	updatedAt: string;
}

export interface IPatientReviewSideDetails {
	date: string;
	visitId: string;
	diagnoses: DiagnosisViewModel[];
	doctor: Person | undefined;
}

export interface IDiagnosis {
	idUlid: string;
	type: string;
	note: string;
	icdType: string;
	patientVisit: IVisitMinified;
	recordedAt: string;
	recorderBy: IDoctorInfo;
	showNote: boolean;
	title: string;
	diagnosisType: IMasterData;
	updatedBy: IRecordedBy;
	updatedAt: string;
	isActivated: boolean;
	patientVisitIdUlid: string;
	patientIdUlid: string;
	recordVersion: number;
}

export interface IIcdCode {
	id: string;
	code: string;
	icdType: string;
	name: string;
	thaiName: string;
	chronicDiseaseType: number | null;
	exportProced: any;
	hosGuid: any;
	hosGuidExt: any;
}

export interface IReDiagnosis {
	dateTime: string;
	visitId: string;
	diagnosisData: DiagnosisViewModel[];
}

export interface IProgressNote {
	subjective: string;
	objective: string;
	assessment: string;
	plan: string;
	updatedBy: IRecordedBy;
	updatedAt: string;
}

export interface IPhysicalExaminationTemplate {
	IdUlid: string;
	id: string;
	title: string;
	note: string;
	orgIdUlid: string;
	docIdUlid: string;
	document: IPhysicalExaminationDocument;
	org: IInsuranceCcPlans;
	recordVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;
}

export interface IPhysicalExaminationDocument {
	idUlid: string;
	fileName: string;
	originalFileName: string;
	path: string;
	sizeInKb: number;
	mimeType: string;
	recordVersion: number;
}
