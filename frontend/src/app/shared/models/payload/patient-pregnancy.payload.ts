import { getUTCDateTime } from "@shared/functions/date.functions";
import { PatientPregnancyFormModel } from "@shared/models/forms/patient-pregnancy.form";


export class PatientPregnancyPayload {
	pregnancyStatus: boolean;
	items: PregnancyPayload[];

	static mapFromFormModel(pregnancyStatus: boolean, formData: PatientPregnancyFormModel[]) {
		const payload = new PatientPregnancyPayload();
		payload.pregnancyStatus = pregnancyStatus;
		payload.items = formData.map(item => PregnancyPayload.mapFromFormModel(item)) || [];
		return payload;
	}
}
export class PregnancyPayload {
	idInt: number | null;
	isPregnant: boolean | null;
	isBreastfeeding: boolean | null;
	gestationalAgeInWeeks: number | null;
	youngestChildAge: number | null;
	youngestChildAgeUnit: number | null;
	gestationalAgeAt: string;
	recordVersion: number | undefined;
  isActive: number | null;

	static mapFromFormModel(formData: PatientPregnancyFormModel) {
		const payload = new PregnancyPayload();
		payload.idInt = formData.idInt;
		payload.isPregnant = formData.isPregnant;
		payload.isBreastfeeding = formData.isBreastfeeding;
		payload.gestationalAgeAt = getUTCDateTime();
		payload.gestationalAgeInWeeks = formData.gestationalAgeInWeeks;
		payload.youngestChildAge = formData.youngestChildAge.searchText as number;
		payload.youngestChildAgeUnit = formData.youngestChildAge.selectedItemId as number;
		payload.recordVersion = formData.recordVersion;
    payload.isActive = formData.isActive;

		return payload;
	}
}
