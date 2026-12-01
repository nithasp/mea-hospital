import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IHospitalType } from "../../interfaces/http/IHospitalType";

export class HospitalTypeViewModel extends ConcurrencyRequest {
	id: number;
	name: string;

	static mapFromHttpModel(httpData: IHospitalType): HospitalTypeViewModel {
		const viewData = new HospitalTypeViewModel();

		viewData.id = httpData.id;
		viewData.name = httpData.name;

		return viewData;
	}
}
