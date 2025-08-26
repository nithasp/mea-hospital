import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IBuilding } from "@shared/models/interfaces/http/IBuilding";
import { BuildingPayload } from "@shared/models/payload/building.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class BuildingHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getBuildings(entityId: string, filters: ICustomFilters = {}): Observable<IPageableData<IBuilding>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IBuilding>>>(
				`mso/${entityId}/buildings`,
				ErrorHandlerEnum.CORP_SETUP_BUILDING_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getBuilding(entityId: string, buildingId: string, filters: ICustomFilters = {}): Observable<IBuilding> {
		return this.baseHttpService
			.get<IBase<IBuilding>>(`mso/${entityId}/buildings/${buildingId}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getBuildingsCount(entityId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.getWrapper<IBase<IRecordCount>>(
				`mso/${entityId}/buildings-count`,
				ErrorHandlerEnum.CORP_SETUP_BUILDING_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data?.count || 0));
	}

	addBuilding(entityId: string, payload: BuildingPayload): Observable<IBuilding> {
		return this.baseHttpService
			.post<IBase<IBuilding>>(`mso/${entityId}/buildings`, payload)
			.pipe(map(response => response.data));
	}

	checkDuplicateBuildingOrFloor(
		entityId: string,
		domain: string,
		filters: ICustomFilters = {}
	): Observable<IData<IBuilding>> {
		return this.baseHttpService
			.get<IBase<IData<IBuilding>>>(`mso/${entityId}/duplicate/${domain}`, setFilter(filters))
			.pipe(map(response => response.data));
	}
}
