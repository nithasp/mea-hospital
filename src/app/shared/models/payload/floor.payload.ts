import { FloorFormModel } from "@shared/models/forms/floor.form";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class FloorPayload extends ConcurrencyPayload {
	floorIdUlid: string | null;
	id: string;
	msoIdUlid: string;
	title: string;
	description: string;
	note: string;

	static mapFromFormModel(formData: FloorFormModel): FloorPayload {
		let payload = new FloorPayload();
		payload.floorIdUlid = formData.idUlid;
		payload.id = formData.floorId;
		payload.title = formData.floorName;
		payload.msoIdUlid = formData.msoIdUlid as string;
		payload.description = formData.description;
		payload.note = formData.note;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}
