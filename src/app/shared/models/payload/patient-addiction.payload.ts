import { PatientAddictionFormModel } from "@shared/models/forms/patient-addiction.form";

export class PatientAddictionPayload {
	items: AddictionItemPayload[];
	deletedItems: string[];

	static mapFromFormModel(formData: PatientAddictionFormModel[], deletedItem: string[]) {
		const payload = new PatientAddictionPayload();
		payload.items = formData.map(item => AddictionItemPayload.mapAddictionFormModel(item)) || [];
		payload.deletedItems = deletedItem;
		return payload;
	}
}

export class AddictionItemPayload {
	idInt: string | null;
	addictionType: number | null;
	title: string | null;
	addictionFrequency: number | null;
	durationInYears: number | null;
	note: string | null;
	recordVersion?: number;

	static mapAddictionFormModel(formData: PatientAddictionFormModel) {
		const payload = new AddictionItemPayload();
		payload.idInt = formData.idInt;
		payload.addictionType = formData.addictionTypeId;
		payload.title = formData.title;
		payload.addictionFrequency = formData.addictionFrequencyId;
		payload.durationInYears = formData.durationInYears;
		payload.note = formData.note;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}
