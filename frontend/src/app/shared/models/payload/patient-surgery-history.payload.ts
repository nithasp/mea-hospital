import { getMonthNumberFromDate } from "@shared/functions/date.functions";
import { PatientSurgeryHistoryFormModel } from "@shared/models/forms/patient-surgery-history.form";

export class PatientSurgeryHistoryPayload {
	items: SurgeryHistoryItemPayload[];
	deletedItems: string[];

	static mapFromFormModel(formData: PatientSurgeryHistoryFormModel[], deletedItem: string[]) {
		const payload = new PatientSurgeryHistoryPayload();
		payload.items = formData.map(item => SurgeryHistoryItemPayload.mapFromFormModel(item)) || [];
		payload.deletedItems = deletedItem;
		return payload;
	}
}

export class SurgeryHistoryItemPayload {
	idInt: string | null;
	title: string | null;
	month: number | null;
	year: number | null;
	recordVersion?: number;

	static mapFromFormModel(formData: PatientSurgeryHistoryFormModel) {
		const payload = new SurgeryHistoryItemPayload();
		payload.idInt = formData.idInt;
		payload.title = formData.title;
		payload.month = formData.month ? getMonthNumberFromDate(formData?.month as string) : null;
		payload.year = formData.year ? Number(formData.year) : null;

		payload.recordVersion = formData.recordVersion;

		return payload;
	}
}
