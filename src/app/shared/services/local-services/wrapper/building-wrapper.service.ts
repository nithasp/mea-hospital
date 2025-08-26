import { Observable, Subject } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IBuilding } from "@shared/models/interfaces/http/IBuilding";
import { BuildingPayload } from "@shared/models/payload/building.payload";
import { BuildingViewModel } from "@shared/models/view/building.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { BuildingHttpService } from "@shared/services/local-services/http/building-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class BuildingWrapperService {
	updateBuildingCount$ = new Subject<void>();

	constructor(private buildingHttpService: BuildingHttpService, private autocompleteService: AutocompleteService) {}

	getBuildings(entityId: string, filters: ICustomFilters = {}): Observable<IPageableData<BuildingViewModel>> {
		return this.buildingHttpService.getBuildings(entityId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => BuildingViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getBuilding(entityId: string, buildingId: string, filters: ICustomFilters = {}): Observable<BuildingViewModel> {
		return this.buildingHttpService
			.getBuilding(entityId, buildingId, filters)
			.pipe(map(response => BuildingViewModel.mapFromHttpModel(response)));
	}

	getBuildingsForAutoComplete(
		institutionId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<IBuilding>>> {
		return this.autocompleteService.getAutocompleteOptions<IBuilding>(
			this.buildingHttpService.getBuildings(institutionId, filters),
			item => AutoCompleteOption.mapData<IBuilding>(item, ["idUlid"], ["title"])
		);
	}

	getBuildingsCount(entityId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.buildingHttpService.getBuildingsCount(entityId, filters);
	}

	getUpdatedBuildingCount() {
		return this.updateBuildingCount$.asObservable();
	}

	addBuilding(entityId: string, payload: BuildingPayload): Observable<BuildingViewModel> {
		return this.buildingHttpService
			.addBuilding(entityId, payload)
			.pipe(map(response => BuildingViewModel.mapFromHttpModel(response)));
	}

	checkDuplicateBuildingOrFloor(
		entityId: string,
		domain: string,
		filter: ICustomFilters = {}
	): Observable<BuildingViewModel[]> {
		return this.buildingHttpService.checkDuplicateBuildingOrFloor(entityId, domain, filter).pipe(
			map(response => {
				return response?.items?.length ? response.items.map(item => BuildingViewModel.mapFromHttpModel(item)) : [];
			})
		);
	}
}
