import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IFloor } from "@shared/models/interfaces/http/IFloor";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class FloorHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getBuildingFloors(buildingId: string, filters: ICustomFilters = {}): Observable<IPageableData<IFloor>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IFloor>>>(
				`buildings/${buildingId}/floors`,
				ErrorHandlerEnum.CORP_SETUP_FLOOR_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getBuildingFloorsCount(buildingId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`buildings/${buildingId}/floors-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}
}
