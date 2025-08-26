import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { formatDate } from "@shared/functions";
import { PatientAllergyFormModel } from "@shared/models/forms/patient-allergy.form";

export class PatientAllergyPayload {
	hasAllergy: boolean;
	items: AllergyItemPayload[];
	deletedItems: string[];

	static mapFromFormModel(hasAllergy: boolean, formData: PatientAllergyFormModel[], deletedItem: string[]) {
		const payload = new PatientAllergyPayload();
		payload.hasAllergy = hasAllergy;
		payload.items = formData.map(item => AllergyItemPayload.mapAllergyFormModel(item)) || [];
		payload.deletedItems = deletedItem;
		return payload;
	}
}

export class AllergyItemPayload {
	idInt: string | null;
	title: string | null;
	allergyCategory: number | null;
	noAllowAllergy: boolean | null;
	allergySeverityLevel: number | null;
	durationInMonths: number | null;
	durationInYears: number | null;
	symptoms: string | null;
	note: string | null;
	recordVersion?: number;
	genericId: number | null;
  orderSeverityId?: number;
	allergyStatus?: string | null;
  drugGroup?: number;
	naranjoScore?: number;
  startDate?: string;
  endDate?: string;
  attachFormData?: number;
  cause?: string;
  result?: number;
  relation?: number;
  

	static mapAllergyFormModel(formData: PatientAllergyFormModel) {
		const payload = new AllergyItemPayload();
		payload.idInt = formData.idInt;
		payload.title = formData.title;
		payload.allergyCategory = formData.allergyCategoryId;
		payload.durationInMonths = formData.durationInMonths;
		payload.durationInYears = formData.durationInYears;
		payload.symptoms = formData.symptoms;
		payload.note = formData.note;
		payload.noAllowAllergy = formData?.hasAllergy;
		payload.recordVersion = formData.recordVersion;
		payload.genericId = formData.genericId;
		payload.orderSeverityId = formData.orderSeverityId;
		payload.drugGroup = formData.drugGroup;
		payload.naranjoScore = formData.naranjoScore;
		payload.startDate = formData.startDate ? formatDate(formData?.startDate, DATE_PAYLOAD_FORMAT) : formData.startDate;
		payload.endDate = formData.latestDate ? formatDate(formData?.latestDate, DATE_PAYLOAD_FORMAT) : formData.latestDate;
		payload.allergyStatus = formData.allergyStatus;
		payload.attachFormData = formData.attachFormData;
    payload.result = formData?.result_id;
    payload.relation = formData?.relation_id;
    payload.cause = formData?.cause;
		return payload;
	}
}
