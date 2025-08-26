import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IHospital } from "../../interfaces/http/IHospital";

export class HospitalViewModel extends ConcurrencyRequest {
	id: number;
	typeId: number;
	typeName: string;
	title: string;
	code: string;
	enabled: number; // TODO: check why cannot use boolean, will not be useable in column setting
	address: string;
	bedCount: number;

	static mapFromHttpModel(httpData: IHospital): HospitalViewModel {
		const viewData = new HospitalViewModel();

		viewData.id = httpData.id;
		if (httpData.hospital_type) {
			viewData.typeId = httpData.hospital_type.id;
			viewData.typeName = httpData.hospital_type.name;
		}
		viewData.code = httpData.hospital_code;
		viewData.title = httpData.hospital_name;
		viewData.enabled = httpData.enabled;

		viewData.address = httpData.address;
		viewData.bedCount = httpData.bedCount;

		return viewData;
	}
}
