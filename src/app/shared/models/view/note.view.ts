import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { INote } from "@shared/models/interfaces/http/INote";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export class NoteViewModel implements IConcurrencyRequest {
	idInt: number;
	note: string;
	updatedBy: IRecordedBy;
	updatedAt: string;
	recordVersion?: number;

	static mapFromHttpModel(httpData: INote): NoteViewModel {
		const viewData = new NoteViewModel();
		viewData.idInt = httpData.idInt;
		viewData.note = httpData.note;
		viewData.updatedBy = httpData.updatedBy || httpData.recordedBy;
		viewData.updatedAt = httpData.updatedAt || httpData.recordedDate;
		viewData.recordVersion = httpData.recordVersion;
		return viewData;
	}
}
