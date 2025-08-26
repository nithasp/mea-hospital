import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { setFilter } from "@shared/functions/form.functions";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IInventoryMasterStockOverview } from "@shared/models/interfaces/http/IInventoryMasterStockOverview";
import { InventoryMasterStockOverviewPayload } from "@shared/models/payload/inventory-master-stock-overview.payload";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { IInventoryBatchNo } from "@shared/models/interfaces/http/IInventoryBatchNo";
import { IInventoryAdjustStock } from "@shared/models/interfaces/http/IInventoryAdjustStock";

@Injectable()
export class InventoryMasterStockOverviewHttpServices {
	constructor(private baseHttpService: BaseGatewayHttpService) {}

	getStockList(filters: IInventoryMasterStockOverviewFilters): Observable<IDataV2<IInventoryMasterStockOverview>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryMasterStockOverview>>>(`stock/overview/list`, filters)
			.pipe(map(response => response.data));
	}

  getBatchNoList(filters: any): Observable<IDataV2<IInventoryBatchNo>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryBatchNo>>>(`x`, filters)
			.pipe(map(response => response.data));
	}

	getStockViewById(stockOverviewId: number): Observable<IInventoryMasterStockOverview> {
		return this.baseHttpService
			.get<IBaseV2<IInventoryMasterStockOverview>>(`stock/overview/${stockOverviewId}`)
			.pipe(map(response => response.data));
	}

	createStockView(payload: InventoryMasterStockOverviewPayload) {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<any>>>(`stock/overview`, payload)
			.pipe(map(response => response.data));
	}

	updateStockView(payload: InventoryMasterStockOverviewPayload, Id: number) {
		return this.baseHttpService
			.patch<IBaseV2<IDataV2<any>>>(`stock/overview/${Id}`, payload)
			.pipe(map(response => response.data));
	}

  getStockListById(itemId: number): Observable<any> {
		return this.baseHttpService
			.get<IBaseV2<any>>(`inventory/item-info/${itemId}`)
			.pipe(map(response => response.data));
	}

	printTransferRequest(
		id: number,
		isLocal: boolean,
		type: "Original" | "Copy" = "Original"
	): Observable<IBaseV2<{ Pdf: any }>> {
		return this.baseHttpService.get(
			`billing/payor/print/${id}`,
			setFilter({
				th_lang: isLocal,
				type
			})
		);
	}

  getAdjustStockList(payload:any):Observable<IBaseV2<IDataV2<IInventoryAdjustStock>>>{
    return this.baseHttpService.post(`adjust-stock`, payload);
  }

  createAdjustStockList(payload: any):Observable<IBaseV2<string>>{
    return this.baseHttpService.post(`adjust-stock/create`, payload);
  }

  getHistoryList(payload:any):Observable<IBaseV2<IDataV2<any>>>{
    return this.baseHttpService.post(`adjust-stock/history-log`, payload);
}
}
