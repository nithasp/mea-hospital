import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IEmergencyAndAccident } from "@shared/models/interfaces/http/IEmergencyAndAccident";
import { IEmergencyAccidentFilter } from "@shared/models/interfaces/filters/IEmergencyAccidentFilter";
import { EmergencyAndAccidentPayload } from "@shared/models/payload/emergency-and-accident.payload";

@Injectable()
export class EmergencyAndAccidentHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getEmergencyAndAccidentList(filters: IEmergencyAccidentFilter): Observable<IDataV2<IEmergencyAndAccident>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IEmergencyAndAccident>>>(`emergency/patient`, filters)
			.pipe(map(response => response.data));
	}

	getEmergencyAndAccidentById(emergencyId: number): Observable<IEmergencyAndAccident> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IEmergencyAndAccident>>(`emergency/${emergencyId}`)
			.pipe(map(response => response.data));
	}

	addUpdateEmergencyAccident(payload: EmergencyAndAccidentPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`emergency`, payload)
			.pipe(map(response => response.data));
	}

	printEmergencySummary(filters: { id: number; lang: string; blank: boolean; }): Observable<IBaseV2<{ pdf: string }>> {
		return this.baseGatewayHttpService
			.post(`emergency/print`, filters);
	}
}
