import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IFloor } from "@shared/models/interfaces/http/IFloor";
import { FloorViewModel } from "@shared/models/view/floor.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FloorHttpService } from "@shared/services/local-services/http/floor-http.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class FloorWrapperService {
	constructor(
		private progressStatusWrapperService: ProgressStatusWrapperService,
		private floorHttpService: FloorHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getBuildingFloors(buildingId: string, filters: ICustomFilters = {}): Observable<IPageableData<FloorViewModel>> {
		return this.floorHttpService.getBuildingFloors(buildingId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => FloorViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getBuildingFloorsForAutoComplete(
		buildingId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<IFloor>>> {
		return this.autocompleteService.getAutocompleteOptions(
			this.floorHttpService.getBuildingFloors(buildingId, filters),
			item => AutoCompleteOption.mapData<IFloor>(item, ["idUlid"], ["title"])
		);
	}

	getBuildingFloorsCount(buildingId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.floorHttpService.getBuildingFloorsCount(buildingId, filters);
	}
}
