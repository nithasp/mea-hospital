import { ConcurrencyRequest } from "../computed-classes/concurrency";
import { IPatientOrderNote } from "../interfaces/http/IPatientOrderNote";

export class PatientOrderNoteViewModel extends ConcurrencyRequest {
	id: number;
	visit_uuid: string;
	note: string | null;
	order_module: string;
	is_active: number;

	static mapFromHttpModel(httpData: IPatientOrderNote): PatientOrderNoteViewModel {
		const viewData = new PatientOrderNoteViewModel();
		viewData.id = httpData.id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.note = httpData.note;
		viewData.order_module = httpData.order_module;
		viewData.is_active = httpData.is_active;

		return viewData;
	}
}
