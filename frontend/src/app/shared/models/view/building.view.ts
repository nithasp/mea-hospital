import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IBuilding } from "@shared/models/interfaces/http/IBuilding";
import { FloorViewModel } from "@shared/models/view/floor.view";

export class BuildingViewModel extends ConcurrencyRequest {
	idUlid: string;
	id: string;
	msoUlid: string;
	title: string;
	msoTitle: string;
	description: string;
	note: string;
	floors: FloorViewModel[];

	static mapFromHttpModel(httpData: IBuilding): BuildingViewModel {
		const viewData = new BuildingViewModel();
		viewData.id = httpData.id;
		viewData.idUlid = httpData.idUlid;
		viewData.msoUlid = httpData.msoIdUlid;
		viewData.title = httpData.title;
		if (httpData.medicalServiceOrg) {
			viewData.msoTitle = httpData.medicalServiceOrg.title;
		}
		viewData.description = httpData.description;
		viewData.note = httpData.note;
		viewData.floors = Array.isArray(httpData.floors)
			? httpData.floors.map(floor => FloorViewModel.mapFromHttpModel(floor))
			: [];
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}
