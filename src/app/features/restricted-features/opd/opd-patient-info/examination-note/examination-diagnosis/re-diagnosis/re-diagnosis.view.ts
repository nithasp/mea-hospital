import { IDiagnosisHistory, IDiagnosisVisitHistory } from "@shared/models/interfaces/http/IDiagnosisVisitHistory";

export class DiagnosisVisitHistoryView {
	visitId: string;
	visitDate: string;
	diagnoses: DiagnosisHistoryView[] = [];
	static mapFromHttpModel(httpData: IDiagnosisVisitHistory): DiagnosisVisitHistoryView {
		const viewData = new DiagnosisVisitHistoryView();

		viewData.visitId = httpData.visit_no;
		viewData.visitDate = httpData.visit_date;
		viewData.diagnoses = httpData.diagnoses.map(diagnosis => DiagnosisHistoryView.mapFromHttpModel(diagnosis));

		return viewData;
	}
}

export class DiagnosisHistoryView {
	diagnosisId: number;
	medicalParentCodeName: string;
	medicalParentCodeId: string;
	diagnosisTypeValue: string;
	medicalCodeId: number;
	medicalCodeName: string;
	medicalCodeNameId: string;
	isFavourite: boolean;

	static mapFromHttpModel(httpData: IDiagnosisHistory): DiagnosisHistoryView {
		const viewData = new DiagnosisHistoryView();

		viewData.diagnosisId = httpData.diagnosis_id;
		viewData.diagnosisTypeValue = httpData.diagnosis_type_name;
		viewData.medicalParentCodeName = httpData.medical_parent_code_name;
		viewData.medicalParentCodeId = httpData.medical_parent_code_id;
		viewData.medicalCodeId = httpData.medical_code_id;
		viewData.medicalCodeName = httpData.medical_code_name;
		viewData.medicalCodeNameId = httpData.medical_code_name_id;
		viewData.isFavourite = httpData.is_favourite;

		return viewData;
	}
}
