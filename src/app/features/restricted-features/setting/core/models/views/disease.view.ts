import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IDisease } from "../../interfaces/http/IDisease";

export class DiseaseViewModel extends ConcurrencyRequest {
	id: number;
	code: string;
	name: string;
	value: string;

	static mapFromHttpModel(httpData: IDisease): DiseaseViewModel {
		const viewData = new DiseaseViewModel();

		viewData.id = httpData.id;
		viewData.code = httpData.code;
		viewData.name = httpData.name;
		viewData.value = `${httpData.code} - ${httpData.name}`;
		return viewData;
	}
}
