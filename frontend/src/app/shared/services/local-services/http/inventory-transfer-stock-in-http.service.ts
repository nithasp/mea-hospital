import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { setFilter } from "@shared/functions/form.functions";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IInventoryTransferStockFilters } from "@shared/models/interfaces/filters/IInventoryTransferStockFilters";
import {
	IInventoryTransferStock,
	IInventoryTransferStockInRejectHistory,
	IInventoryTransferStockList,
  IInventoryTransferStockRequestItems
} from "@shared/models/interfaces/http/IInventoryTransferStock";
import { InventoryTransferStockInPayload } from "@shared/models/payload/inventory-transfer-stock-in.payload";

@Injectable()
export class InventoryTransferStockInHttpServices {
	constructor(private baseHttpService: BaseGatewayHttpService) {}

	getTransferStockInList(filters: IInventoryTransferStockFilters): Observable<IDataV2<IInventoryTransferStockList>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryTransferStockList>>>(`transfer-request/stock-in/get`, filters)
			.pipe(map(response => response.data));
	}

	getTransferStockInListById(trStockInId: number): Observable<IInventoryTransferStock> {
		return this.baseHttpService
			.get<IBaseV2<IInventoryTransferStock>>(`transfer-request/stock-in/${trStockInId}`)
			.pipe(map(response => response.data));
	}

	createOrUpdateTransferStockIn(payload: InventoryTransferStockInPayload): Observable<IBaseV2<string>> {
		return this.baseHttpService
			.patch<IBaseV2<string>>(`transfer-request/stock-in`, payload)
			.pipe(map(response => response));
	}

	cancelTransferRequest(payload: { id: number; tr_cancel_reason: string }): Observable<IBaseV2<string>> {
		return this.baseHttpService
			.patch<IBaseV2<string>>(`transfer-request/stock-in/cancel`, payload)
			.pipe(map(response => response));
	}

	sendTransferRequest(trStockInId: number): Observable<IBaseV2<string>> {
		return this.baseHttpService
			.patch<IBaseV2<string>>(`transfer-request/stock-in/send/${trStockInId}`, {})
			.pipe(map(response => response));
	}

	submitTRReceive(payload: {
		tr_id: number;
		receive_requests: { id: number; is_received: number }[];
		received_note: string;
	}): Observable<IBaseV2<string>> {
		return this.baseHttpService
			.post<IBaseV2<string>>(`transfer-request/stock-in/receive`, payload)
			.pipe(map(response => response));
	}

	rejectTRItemById(payload: { tr_req_item_id: number, requested_stock: number }): Observable<IBaseV2<string>> {
		return this.baseHttpService
			.post<IBaseV2<string>>(`transfer-request/stock-in/reject/item`, payload)
			.pipe(map(response => response));
	}

  receiveRejectTR(payload: { tr_id: number, tr_reject_reason: string }): Observable<IBaseV2<string>> {
		return this.baseHttpService
			.post<IBaseV2<string>>(`transfer-request/stock-in/reject`, payload)
			.pipe(map(response => response));
	}

  receiveRejectHistoryLog(payload: { id: number }): Observable<IDataV2<IInventoryTransferStockInRejectHistory>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryTransferStockInRejectHistory>>>(`transfer-request/stock-in/reject/history`, payload)
			.pipe(map(response => response.data));
	}

  deleteTRItemById(tr_req_item_id: number): Observable<IBaseV2<string>> {
		return this.baseHttpService
			.delete<IBaseV2<string>>(`transfer-request/stock-in/delete/${tr_req_item_id}`)
			.pipe(map(response => response));
	}
}
