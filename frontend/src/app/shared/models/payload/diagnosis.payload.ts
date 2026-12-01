import { DiagnosisFormModel } from "@shared/models/forms/diagnosis.form";

export class DiagnosisPayload {
	items: DiagnosisItemPayload[];
	deletedItems: string[];

	static mapForPayload(formData: DiagnosisFormModel[], deletedItems: string[]) {
		const payload = new DiagnosisPayload();
		payload.items = formData.map(item => DiagnosisItemPayload.mapForPayload(item as DiagnosisFormModel));
		payload.deletedItems = deletedItems;
		return payload;
	}
}

export class DiagnosisItemPayload {
	idUlid: string;
	title: string;
	note: string;
	diagnosisType: number;
	isActivated: boolean;
	icdType: string;

	static mapForPayload(formData: DiagnosisFormModel) {
		const payload = new DiagnosisItemPayload();
		payload.idUlid = formData?.idUlid as string;
		payload.title = formData?.title as string;
		payload.note = formData?.note as string;
		payload.icdType = formData.icdType as string;
		payload.diagnosisType = formData?.diagnosisType as number;
		payload.isActivated = formData?.isLock as boolean;
		return payload;
	}
}
