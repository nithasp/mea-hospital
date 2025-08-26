import { getMonthNumberFromDate } from "@shared/functions/date.functions";
import { PatientChronicDiseaseFormModel } from "@shared/models/forms/patient-chronic-disease.form";

export class PatientChronicDiseasePayload {
	hasChronicDisease: boolean;
	items: chronicDiseaseDataPayload[];
	deletedItems: string[];

	static mapFromFormModel(formData: PatientChronicDiseaseFormModel[], deletedItem: string[]) {
		const payload = new PatientChronicDiseasePayload();
		payload.items = formData.map(item => chronicDiseaseDataPayload.mapFromFormModel(item)) || [];
		payload.hasChronicDisease = !!payload.items?.length;
		payload.deletedItems = deletedItem;
		return payload;
	}
}

export class chronicDiseaseDataPayload {
	idInt: string | null;
	id: string | null;
	title: string | null;
	month: number | null;
	year: number | null;
	note: string | null;
	recordVersion?: number;

	static mapFromFormModel(formData: PatientChronicDiseaseFormModel) {
		const payload = new chronicDiseaseDataPayload();
		payload.idInt = formData.idInt;
		payload.id = formData.id;
		payload.title = formData.title;
		payload.month = formData.month ? getMonthNumberFromDate(formData?.month as string) : null;
		payload.year = formData.year ? Number(formData.year) : null;
		payload.note = formData.note;
		payload.recordVersion = formData.recordVersion;

		return payload;
	}
}
