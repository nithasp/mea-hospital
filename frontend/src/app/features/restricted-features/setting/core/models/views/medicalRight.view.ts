import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IMedicalRight } from "../../interfaces/http/IMedicalRight";

export class MedicalRightViewModel extends ConcurrencyRequest {
	id: number;
	rightId: number;
	rightName: string;
	typeRightId: number;
	typeRightName: string;
	amount: number;
	year: number;

	static mapFromHttpModel(httpData: IMedicalRight): MedicalRightViewModel {
		const viewData = new MedicalRightViewModel();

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
		viewData.year = httpData.year;

		return viewData;
	}
}
