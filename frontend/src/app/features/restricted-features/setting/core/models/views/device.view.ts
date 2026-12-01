import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IDevice } from "../../interfaces/http/IDevice";

export class DeviceViewModel extends ConcurrencyRequest {
	id: number;
	code: string;
	name: string;
	value: string;
	amount: number;
	withdrawal_cycle: number;

	static mapFromHttpModel(httpData: IDevice): DeviceViewModel {
		const viewData = new DeviceViewModel();

		viewData.id = httpData.id;
		viewData.code = httpData.device_code;
		viewData.name = httpData.device_name;
		viewData.value = `${httpData.device_code} - ${httpData.device_name}`;
		viewData.amount = httpData.device_amount;
		viewData.withdrawal_cycle = httpData.withdrawal_cycle;

		return viewData;
	}
}
