import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { setFilter } from "@shared/functions/form.functions";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IInventoryTransferStockFilters } from "@shared/models/interfaces/filters/IInventoryTransferStockFilters";
import { IInventoryTransferStock, IInventoryTransferStockInRejectHistory, IInventoryTransferStockList } from "@shared/models/interfaces/http/IInventoryTransferStock";
import { IInventoryBatchNo } from "@shared/models/interfaces/http/IInventoryBatchNo";
import { InventoryDispatchPayload } from "@shared/models/payload/inventory-transfer-stock-out.payload";

@Injectable()
export class InventoryTransferStockOutHttpServices {
	constructor(private baseHttpService: BaseGatewayHttpService) {}

	getTransferStockOutList(filters: IInventoryTransferStockFilters): Observable<IDataV2<IInventoryTransferStockList>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryTransferStockList>>>(`transfer-request/stock-out/get`, filters)
			.pipe(map(response => response.data));
	}

	getTransferStockOutListById(trStockOutId: number): Observable<IInventoryTransferStock> {
		return this.baseHttpService
			.get<IBaseV2<IInventoryTransferStock>>(`transfer-request/stock-in/${trStockOutId}`)
			.pipe(map(response => response.data));
	}

  getAutoBatchSelection(filters: any): Observable<IBaseV2<IInventoryBatchNo[]>> {
		return this.baseHttpService
			.get<IBaseV2<IInventoryBatchNo[]>>(`inventory/batch`, filters)
			.pipe(map(response => response));
	}


  dispatchTransferRequestItems(payload: InventoryDispatchPayload){
    return this.baseHttpService
			.post<IBaseV2<string>>(`transfer-request/stock-out/dispatch`, payload)
			.pipe(map(response => response.data));
  }

  cancelDispatchItem(payload: {id: number, tr_cancel_reason: string}, trId: number) {
    return this.baseHttpService.patch<IBaseV2<string>>(`transfer-request/stock-out/${trId}/cancel-dispatch`, payload)
    .pipe(map(response => response.data));
  }

  forceCompleteTr(payload : {reason: string}, trId: number){
    return this.baseHttpService.patch<IBaseV2<string>>(`transfer-request/stock-out/${trId}/force-complete`, payload)
  }

  rejectTr(id: number){
    return this.baseHttpService.patch<IBaseV2<string>>(`transfer-request/stock-out/${id}/reject`, {})
    .pipe(map(response => response.data));
  }


  cancelDispatchLog(trId: number){
    return this.baseHttpService.get<IBaseV2<{canceled_items: IInventoryTransferStockInRejectHistory[]}>>(`transfer-request/stock-out/${trId}/cancel-dispatch-log`)
    .pipe(map(response => response.data));
  }
}
