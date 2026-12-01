import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ILabBloodDispatched } from "@shared/models/interfaces/http/ILabBloodDispatched";
import { ILabBloodBankFilter } from "@shared/models/interfaces/filters/ILabBloodBankFilter";
import { LabBloodReturnPayload } from "@shared/models/payload/lab-blood-return.payload";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Injectable()
export class LabBloodDispatchedHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getLabBloodDispatchedList(filters: ILabBloodBankFilter): Observable<IDataV2<ILabBloodDispatched>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<ILabBloodDispatched>>>(`blood_dispatch/list`, filters)
			.pipe(map(response => response.data));
	}

	getLabBloodDispatchedById(dispatchedId: number): Observable<ILabBloodDispatched> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ILabBloodDispatched>>(`blood_dispatch/${dispatchedId}`)
			.pipe(map(response => response.data));
	}

	returnDispatchedBloodStock(dispatchedId: number, payload: LabBloodReturnPayload): Observable<ILabBloodDispatched> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<ILabBloodDispatched>>(`blood_dispatch/${dispatchedId}`, payload)
			.pipe(map(response => response.data));
	}

	revertToBloodStock(dispatchedId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`blood_dispatch/revert/${dispatchedId}`, {});
	}
}
