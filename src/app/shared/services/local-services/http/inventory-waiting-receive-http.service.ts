import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IInventoryWaitingReceiveFilters } from "@shared/models/interfaces/filters/IInventoryWaitingReceiveFilters";
import { IInventoryWaitingReceiveList } from "@shared/models/interfaces/http/IInventoryWaitingReceive";

@Injectable()
export class InventoryWaitingReceiveHttpServices {
	constructor(private baseHttpService: BaseGatewayHttpService) {}

  getWaitingReceiveList(filters: IInventoryWaitingReceiveFilters): Observable<IDataV2<IInventoryWaitingReceiveList>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryWaitingReceiveList>>>(`stock/waiting/receive`, filters)
			.pipe(map(response => response.data));
	}

  updateWaitingReceiveReject(payload:{ id: number; reject_reason: string }): Observable<IBaseV2<string>>{
      return this.baseHttpService
      .post<IBaseV2<string>>(`stock/waiting/receive/reject`, payload)
			.pipe(map(response => response));     
  }

  updateWaitingReceiveReceive(payload: { id: number,received_note:string, waiting_receive_item_request :Array<{ id: number, is_received:number}>}): Observable<IBaseV2<string>>{
    return this.baseHttpService
    .post<IBaseV2<string>>(`stock/waiting/receive/create`, payload)
    .pipe(map(response => response));
  }

  getInventorManualDispatchByid(dispatchIds: number): Observable<any> {
		return this.baseHttpService
			.get<IBaseV2<any>>(`manual-dispatch/${dispatchIds}`)
			.pipe(map(response => response.data));
	}
}
