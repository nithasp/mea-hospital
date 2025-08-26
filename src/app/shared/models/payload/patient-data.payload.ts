import { VitalBaseFormDataModel } from "@shared/models/forms/visit-vitals.form";

export class NurseNotePayload {
	id: string;
	note: string;
	attachments?: string[];
}

export class CommonNotePayload {
	note: string;
	noteType: number;
	id: string;
	attachments?: [];
}

export class VitalsPayload {
	groupId: string;
	note?: string;
	vitals: VitalBaseFormDataModel[];
}

export class VitalsBasePayload {
	id: string | number;
	unit: number;
	value: string | null;
	type: number;

	static mapFromFormDataModel(formData: VitalBaseFormDataModel): VitalsBasePayload {
		const payload = new VitalsBasePayload();

		payload.id = formData.id as string;
		payload.unit = formData.unit as number;
		payload.value = formData.value ? String(formData.value) : null;
		payload.type = formData.type as number;
		return payload;
	}
}
