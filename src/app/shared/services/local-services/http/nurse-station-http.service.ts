import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { INurseStation, IStationAssociationCheck } from "@shared/models/interfaces/http/INurseStation";
import { NurseStationPayload } from "@shared/models/payload/nurse-station.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class NurseStationHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAllNurseStations(
		errorHandlerType: ErrorHandlerEnum,
		filters: ICustomFilters = {}
	): Observable<IPageableData<INurseStation>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<INurseStation>>>(`stations`, errorHandlerType, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getNurseStation(nurseStationId: string, filters: ICustomFilters): Observable<INurseStation> {
		return this.baseHttpService
			.get<IBase<INurseStation>>(`stations/${nurseStationId}`)
			.pipe(map(response => response.data));
	}

	addUpdateNurseStation(payload: NurseStationPayload): Observable<INurseStation> {
		return this.baseHttpService.post<IBase<INurseStation>>(`station`, payload).pipe(map(response => response.data));
	}

	getAllNurseStationsOverview(filters: ICustomFilters = {}): Observable<IPageableData<INurseStation>> {
		return this.baseHttpService
			.get<IBase<IPageableData<INurseStation>>>(`stations/overview`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	checkStationAssociation(stationId: string): Observable<IBase<IStationAssociationCheck[]>> {
		return this.baseHttpService.get<IBase<IStationAssociationCheck[]>>(`stations/${stationId}/association`)
			.pipe(map(response => response));
	}
}
