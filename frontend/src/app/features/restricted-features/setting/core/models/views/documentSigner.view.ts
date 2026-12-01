import { formatPhoneNumber } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";

import { IDocumentSigner } from "../../interfaces/http/IDocumentSigner";

export class DocumentSignerViewModel extends ConcurrencyRequest {
	id: number;
	workTypeId: number;
	workTypeName: string;
	name: string;
	position: string;
	phoneNumber: string;

	static mapFromHttpModel(httpData: IDocumentSigner): DocumentSignerViewModel {
		const viewData = new DocumentSignerViewModel();

		viewData.id = httpData.id;

		if (httpData.work_type) {
			viewData.workTypeId = httpData.work_type.id;
			viewData.workTypeName = httpData.work_type.name;
		}
		viewData.name = httpData.name;
		viewData.position = httpData.position;
		viewData.phoneNumber = httpData.phoneNumber ? formatPhoneNumber(httpData.phoneNumber) : httpData.phoneNumber;

		return viewData;
	}
}
