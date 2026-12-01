import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IMedicalTreatmentRight } from "../../interfaces/http/IMedicalTreatmentRight";

export class MedicalTreatmentRightViewModel extends ConcurrencyRequest {
	id: number;
	rightId: number;
	rightName: string;
	typeRightId: number;
	typeRightName: string;
	amount: number;

	static mapFromHttpModel(httpData: IMedicalTreatmentRight): MedicalTreatmentRightViewModel {
		const viewData = new MedicalTreatmentRightViewModel();

		viewData.id = httpData.id;

		if (httpData.rights) {
			viewData.rightId = httpData.rights.id;
			viewData.rightName = httpData.rights.name;
		}
		if (httpData.type_rights) {
			viewData.typeRightId = httpData.type_rights.id;
			viewData.typeRightName = httpData.type_rights.name;
		}
		viewData.amount = httpData.amount;

		return viewData;
	}
}
