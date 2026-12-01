import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ILabBloodReserved } from "@shared/models/interfaces/http/ILabBloodReserved";
import { ILabBloodBankFilter } from "@shared/models/interfaces/filters/ILabBloodBankFilter";
import { LabBloodDispatchedViewModel } from "@shared/models/view/lab-blood-dispatched.view";
import { LabBloodDispatchPayload } from "@shared/models/payload/lab-blood-dispatch.payload";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Injectable()
export class LabBloodReservedHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getLabBloodReservedList(filters: ILabBloodBankFilter): Observable<IDataV2<ILabBloodReserved>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<ILabBloodReserved>>>(`blood_reserve/list`, filters)
			.pipe(map(response => response.data));
	}

	getLabBloodReservedById(reservedId: number): Observable<ILabBloodReserved> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ILabBloodReserved>>(`blood_reserve/${reservedId}`)
			.pipe(map(response => response.data));
	}

	getReserveBloodReport(reservedId: number): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`blood_reserve/report/${reservedId}`);
	}

	cancelBloodReservation(reservedId: number): Observable<ILabBloodReserved> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<ILabBloodReserved>>(`blood_reserve/${reservedId}`)
			.pipe(map(response => response.data));
	}

	dispatchBlood(dispatchData: LabBloodDispatchPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`blood_dispatch`, dispatchData)
			.pipe(map(response => response));
	}
}
