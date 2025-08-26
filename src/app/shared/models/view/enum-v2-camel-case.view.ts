import { IEnumV2 } from "../interfaces/base/IEnumV2";
import {
	ConcurrencyRequestV2CamelCaseViewModel,
	IConcurrencyRequestV2CamelCaseViewModel
} from "./concurrency-request-v-2-camel-case.view";

export class EnumV2CamelCaseViewModel implements IConcurrencyRequestV2CamelCaseViewModel {
	id: number;
	isActive: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	createdAt: string | null;
	createdBy: string | null;
	createdByName: string | null;
	updatedAt: string | null;
	updatedBy: string | null;
	updatedByName: string | null;
	deletedAt: string | null;
	deletedBy: string | null;
	deletedByName: string | null;
	name: string;
	sequence: number;
	enumType: string;

	static mapFromHttpModel(httpData: IEnumV2 | null | undefined): EnumV2CamelCaseViewModel | null {
		if (!httpData) {
			return null;
		}
		const viewData = new EnumV2CamelCaseViewModel();
		const concurrencyRequestV2Data = ConcurrencyRequestV2CamelCaseViewModel.mapFromHttpModel(httpData);

		viewData.name = httpData.name;
		viewData.sequence = httpData.sequence;
		viewData.enumType = httpData.enum_type;

		return { ...viewData, ...concurrencyRequestV2Data };
	}
}
