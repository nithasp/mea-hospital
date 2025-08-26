import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { map, Observable } from "rxjs";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IPendingList, IPreparedCheckList } from "@shared/models/interfaces/http/ICheckUpPatientList";
import {
	ICheckUpCheckInFilter,
	ICheckUpPatientListFilter
} from "@shared/models/interfaces/filters/ICheckUpPatientListFilter";

@Injectable()
export class CheckUpPatientListHttpService {
	constructor(private _baseGatewayHttpService: BaseGatewayHttpService) {}

	getPatientList(filters: ICheckUpPatientListFilter): Observable<IDataV2<IPreparedCheckList>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<IPreparedCheckList>>>(`check-up/visit-list`, filters)
			.pipe(map(response => response.data));
	}

	getPatientListV2(filters: ICheckUpPatientListFilter): Observable<IDataV2<IPendingList>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<IPendingList>>>(`check-up/visit-list`, filters)
			.pipe(map(response => response.data));
	}

	checkInPatients(filters: ICheckUpCheckInFilter): Observable<string> {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`check-up/check-in`, filters)
			.pipe(map(response => response.data));
	}
}
