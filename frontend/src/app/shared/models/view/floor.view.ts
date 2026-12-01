import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IFloor } from "@shared/models/interfaces/http/IFloor";
import { BuildingViewModel } from "@shared/models/view/building.view";

export class FloorViewModel extends ConcurrencyRequest {
	idUlid: string;
	msoIdUlid: string;
	buildingId: string;
	buildingTitle: string;
	building: BuildingViewModel;
	floorId: string;
	title: string;
	description: string;
	note: string;

	static mapFromHttpModel(httpData: IFloor): FloorViewModel {
		const viewData = new FloorViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.msoIdUlid = httpData.msoIdUlid;
		viewData.buildingId = httpData.parentMsoLocationIdUlid;
		if (httpData.building) {
			viewData.buildingTitle = httpData.building.title;
			viewData.building = BuildingViewModel.mapFromHttpModel(httpData.building);
		}
		viewData.floorId = httpData.id;
		viewData.title = httpData.title;
		viewData.description = httpData.description;
		viewData.note = httpData.note;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}
