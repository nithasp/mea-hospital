import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { ISearchHospital } from "../../interfaces/http/ISearchHospital";
import { ISearchHospitalType } from "../../interfaces/http/ISearchHospitalType";

export class SearchHospitalViewModel extends ConcurrencyRequest {
	Id: string;
	Name: string;
	NameEn: string;
	HospitalType: ISearchHospitalType;
	Code: string;
	static mapFromHttpModel(httpData: ISearchHospital): SearchHospitalViewModel {
		const viewData = new SearchHospitalViewModel();

		viewData.Id = httpData.Id;
		viewData.Name = httpData.Name;
		viewData.NameEn = httpData.NameEn;
		viewData.HospitalType = httpData.HospitalType;
		viewData.Code = httpData.Code;

		return viewData;
	}
}
