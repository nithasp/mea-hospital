import { getUTCDateTime } from "@shared/functions/date.functions";
import { PatientVaccinationFormModel } from "@shared/models/forms/patient-vaccination.form";

export class PatientVaccinationPayload {
	items: PatientVaccinationItemPayload[];
	deletedItems: string[];

	static mapFromFormModel(formData: PatientVaccinationFormModel[], deletedItem: string[]) {
		const payload = new PatientVaccinationPayload();
		payload.items = formData.map(item => PatientVaccinationItemPayload.mapFromFormModel(item)) || [];
		payload.deletedItems = deletedItem;
		return payload;
	}
}

export class PatientVaccinationItemPayload {
	idInt: string | null;
	vaccineName: string | null;
	batchNum: string | null;
	dose: number | null;
	vaccinationRoute: number | null;
	age: number | null;
	vaccinatedAt: string | null;
	vaccinationSource: number | null;
	vaccinatedBy: string | null;
	note: string | null;
	recordVersion?: number;

	static mapFromFormModel(formData: PatientVaccinationFormModel) {
		const payload = new PatientVaccinationItemPayload();
		payload.idInt = formData.idInt;
		payload.vaccineName = formData.vaccineName;
		payload.batchNum = formData.batchNum;
		payload.dose = formData.dose;
		payload.vaccinationRoute = formData.vaccinationRouteId;
		payload.age = Number(formData.age);
		payload.vaccinatedAt = getUTCDateTime(formData.vaccinatedAt as string);
		payload.vaccinationSource = formData.vaccinationSourceId;
		payload.vaccinatedBy = formData.vaccinatedBy;
		payload.note = formData.note;
		payload.recordVersion = formData.recordVersion;

		return payload;
	}
}
