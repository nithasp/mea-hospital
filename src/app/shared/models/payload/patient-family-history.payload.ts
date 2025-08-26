import { PatientFamilyHistoryFormModel } from "@shared/models/forms/patient-family-history.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class PatientFamilyHistoryPayload extends ConcurrencyPayload {
	idUlid: string | null;
	diseaseOfFather: IDeletableEntity<string, string>;
	diseaseOfMother: IDeletableEntity<string, string>;
	diseaseOfSiblings: IDeletableEntity<string, string>;
	diseaseOfOther: IDeletableEntity<string, string>;
	note: string | null;

	static mapFromFormModel(formData: PatientFamilyHistoryFormModel) {
		const payload = new PatientFamilyHistoryPayload();
		payload.idUlid = formData.idUlid;
		payload.diseaseOfFather = {
			items: formData.diseaseOfFather || [],
			deletedItems: formData.deletedDiseaseOfFather || []
		};
		payload.diseaseOfMother = {
			items: formData.diseaseOfMother || [],
			deletedItems: formData.deletedDiseaseOfFather || []
		};
		payload.diseaseOfSiblings = {
			items: formData.diseaseOfSiblings || [],
			deletedItems: formData.deletedDiseaseOfSiblings || []
		};
		payload.diseaseOfOther = {
			items: formData.diseaseOfOther || [],
			deletedItems: formData.deletedDiseaseOfOther || []
		};
		payload.note = formData.note;
		payload.recordVersion = formData.recordVersion;

		return payload;
	}
}
