import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { setFilter } from "@shared/functions/form.functions";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { IInventoryMasterStockOverview } from "@shared/models/interfaces/http/IInventoryMasterStockOverview";
import { IInventoryPoReceiveFilters } from "@shared/models/interfaces/filters/IInventoryPoReceiveFilters";
import { IInventoryPOReceive, IInventoryPOReceiveBase } from "@shared/models/interfaces/http/IInventoryPOReceive";
import { InventoryPOReceivePayload } from "@shared/models/payload/inventory-po-receive.payload";

@Injectable()
export class InventoryPoReceiveHttpServices {
  constructor(private baseHttpService: BaseGatewayHttpService) {}

  getPoReceiveList(filters: IInventoryPoReceiveFilters): Observable<IInventoryPOReceiveBase> {
		return this.baseHttpService
			.post<IBaseV2<IInventoryPOReceiveBase>>(`purchase-order/list`, filters)
			.pipe(map(response => response.data));
	  }
  
  updatePoReceiveArrival(po_id: number, payload:any={}): Observable<IInventoryPOReceiveBase> {
    return this.baseHttpService
      .patch<IBaseV2<any>>(`purchase-order/arrive/${po_id}`, payload)
      .pipe(map(response => response.data));
  }

  getPoItemInfobyId(po_id: number): Observable<IInventoryPOReceive> {
    return this.baseHttpService
      .get<IBaseV2<IInventoryPOReceive>>(`purchase-order/${po_id}`)
      .pipe(map(response => response.data));
  }
  
  updateReceivedItems(
		payload:InventoryPOReceivePayload
	): Observable<IBaseV2<any>>{
		return this.baseHttpService.patch<IBaseV2<any>>(`purchase-order/receive`, payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}


  forceCompletePoReceicve(
		payload:any
	): Observable<IBaseV2<any>>{
		return this.baseHttpService
			.patch<IBaseV2<string>>(`purchase-order/force-complete`, payload)
			.pipe(map(response => response));
	}

  updateWrongInvStatus(
		payload:{po_id:number, wrong_inv:number}
	): Observable<IBaseV2<any>>{
		return this.baseHttpService
			.patch<IBaseV2<string>>(`purchase-order/wrong-inv`, payload)
			.pipe(map(response => response));
	}
  
}