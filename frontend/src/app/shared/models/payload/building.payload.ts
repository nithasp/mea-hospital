import { BuildingFormModel } from "@shared/models/forms/building.form";
import { FloorFormModel } from "@shared/models/forms/floor.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { FloorPayload } from "@shared/models/payload/floor.payload";
import { BuildingViewModel } from "@shared/models/view/building.view";

export class BuildingPayload extends ConcurrencyPayload {
	buildingIdUlid: string | null;
	id: string;
	msoIdUlid?: string;
	title: string;
	description: string;
	note: string;
	floors: IDeletableEntity<FloorPayload, string>;

	static mapFromFormModel(formData: BuildingFormModel): BuildingPayload {
		const payload = new BuildingPayload();
		payload.buildingIdUlid = formData.buildingIdUlid;
		payload.id = formData.buildingId;
		payload.msoIdUlid = formData.entityId as string;
		payload.title = formData.buildingName;
		payload.description = formData.description as string;
		payload.note = formData.note as string;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}

	static mapFromViewModel(viewData: BuildingViewModel): BuildingPayload {
		const payload = new BuildingPayload();
		payload.buildingIdUlid = viewData.idUlid;
		payload.id = viewData.id;
		payload.msoIdUlid = viewData.msoUlid;
		payload.title = viewData.title;
		payload.description = viewData.description;
		payload.note = viewData.note;
		payload.recordVersion = viewData.recordVersion;
		return payload;
	}

	mapFloors(locallyAddedFloors: FloorFormModel[], deletedFloors: Array<string>) {
		this.floors = {
			items: locallyAddedFloors.map(floor => FloorPayload.mapFromFormModel(floor)),
			deletedItems: deletedFloors || []
		};
	}
}
